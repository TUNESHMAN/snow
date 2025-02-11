import * as cdk from 'aws-cdk-lib';
import { Aspects } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigateway';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as codeDeploy from 'aws-cdk-lib/aws-codedeploy';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as kms from 'aws-cdk-lib/aws-kms';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as scheduler from 'aws-cdk-lib/aws-scheduler';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as snsSubs from 'aws-cdk-lib/aws-sns-subscriptions';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { AwsSolutionsChecks, NagSuppressions } from 'cdk-nag';
import * as path from 'path';

import { CfnWebACL, CfnWebACLAssociation } from 'aws-cdk-lib/aws-wafv2';
import { Construct } from 'constructs';
import {
  ApiCloudFrontDistribution,
  ApiTestHarnessConstruct,
  CustomStack,
  CustomStackProps,
  ProgressiveLambda,
  RestApi,
} from '../app-constructs';
import { addTagsToStack, RequiredTagsChecker, Tags } from '../aspects';
import { requiredTags } from '../types';
import { Stage } from '../types/stage';
import { generateApiSubDomain, getRemovalPolicyFromStage } from '../utils';

export interface SnowStatelessStackProps extends CustomStackProps {
  shared: {
    stage: Stage;
    serviceName: string;
    metricNamespace: string;
    logging: {
      logLevel: 'DEBUG' | 'INFO' | 'ERROR';
      logEvent: 'true' | 'false';
      sampleRate: string;
    };
    email: {
      fromEmailAddress: string;
      engineeringTeamEmailGroup: string;
    };
    atlassianAuthorizationUrl: string;
    dashboardName: string;
    dashboardDescription: string;
    createDashboard: boolean;
  };
  stateful: {
    addonTableName: string;
    forgeTableName: string;
    installationTableName: string;
  };
  stateless: {
    api: {
      domainName: string;
      domainCertificateArn: string;
    };
  };
  env: {
    account: string;
    region: string;
  };
  addonTable: dynamodb.Table;
  forgeTable: dynamodb.Table;
  installationTable: dynamodb.Table;
  serviceTable: dynamodb.Table;
  reportBucket: s3.Bucket;
}

export class SnowStatelessStack extends CustomStack {
  private emailQueue: sqs.Queue;
  private emailDeadLetterQueue: sqs.Queue;
  private scheduleQueue: sqs.Queue;
  private scheduleDeadLetterQueue: sqs.Queue;
  private serviceTable: dynamodb.Table;
  private addonTable: dynamodb.Table;
  private reportBucket: s3.Bucket;

  constructor(scope: Construct, id: string, props: SnowStatelessStackProps) {
    super(scope, id, props);

    const {
      shared: {
        stage,
        email: { fromEmailAddress, engineeringTeamEmailGroup },
        logging: { logLevel, logEvent, sampleRate },
        atlassianAuthorizationUrl,
        createDashboard,
        metricNamespace,
      },
      stateful: { addonTableName, forgeTableName, installationTableName },
      stateless: {
        api: { domainCertificateArn, domainName },
      },
      env: { account, region },
      serviceTable,
      addonTable,
      reportBucket,
    } = props;

    this.serviceTable = serviceTable;
    this.addonTable = addonTable;
    this.reportBucket = reportBucket;

    const tags: Tags = {
      'snow:operations:StackId': 'Stateless',
      'snow:operations:ServiceId': `snow-${stage}-service`,
      'snow:operations:ApplicationId': `snow-${stage}`,
      'snow:cost-allocation:Owner': 'Leighton',
      'snow:cost-allocation:ApplicationId': `snow-${stage}`,
      'snow:cost-allocation:Environment': `${stage}`,
    };

    const serviceName = `SnowService-${stage}`;

    const lambdaConfig = {
      POWERTOOLS_LOG_LEVEL: logLevel,
      POWERTOOLS_LOGGER_LOG_EVENT: logEvent,
      POWERTOOLS_LOGGER_SAMPLE_RATE: sampleRate,
      POWERTOOLS_TRACE_ENABLED: 'enabled',
      POWERTOOLS_TRACER_CAPTURE_HTTPS_REQUESTS: 'true',
      POWERTOOLS_SERVICE_NAME: serviceName,
      POWERTOOLS_TRACER_CAPTURE_RESPONSE: 'true',
      POWERTOOLS_METRICS_NAMESPACE: metricNamespace,
    };

    if (stage !== Stage.prod && stage !== Stage.staging) {
      new ApiTestHarnessConstruct(this, 'ApiTestHarness', {
        stage: stage,
      });
    }

    const serviceTableKMSKey = new kms.Key(this, 'ServiceTableKMSKey', {
      enableKeyRotation: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const addonStreamProcessorTopic = new sns.Topic(
      this,
      'AddonStreamProcessorAlarmTopic',
      {
        displayName: `${stage} Addon Stream Processor Error Alarm Topic`,
        topicName: `${stage}-snow-addon-stream-processor-error-alarm-topic`,
      },
    );

    const addonStreamProcessorLambdaApplication =
      new codeDeploy.LambdaApplication(
        this,
        'AddonStreamProcessorApplication',
        {
          applicationName: `addon-stream-processor-lambda-app-${stage}`,
        },
      );

    const {
      lambda: addonStreamProcessorLambda,
      widgets: addonStreamProcessorWidgets,
    } = new ProgressiveLambda(this, 'AddonStreamProcessorLambda', {
      functionName: `${stage}-snow-addon-stream-processor`,
      runtime: lambda.Runtime.NODEJS_20_X,
      entry: path.join(
        __dirname,
        '../stateless/src/adapters/primary/addon-stream-processor/addon-stream-processor.adapter.ts',
      ),
      memorySize: 1024,
      timeout: cdk.Duration.minutes(1),
      handler: 'handler',
      tracing: lambda.Tracing.ACTIVE,
      bundling: {
        minify: true,
        sourceMap: true,
        externalModules: ['@aws-sdk/*'],
      },
      environment: {
        ...lambdaConfig,
        SERVICE_TABLE_NAME: this.serviceTable.tableName,
        ACCOUNT_ID: account,
        REGION: region,
        SERVICE_TABLE_KMS_KEY: serviceTableKMSKey.keyArn,
        STAGE_NAME: stage,
      },
      stageName: stage,
      application: addonStreamProcessorLambdaApplication,
      deploymentConfig:
        stage === Stage.staging || stage === Stage.prod
          ? codeDeploy.LambdaDeploymentConfig.CANARY_10PERCENT_5MINUTES
          : codeDeploy.LambdaDeploymentConfig.ALL_AT_ONCE,
      alarmEnabled: true,
      snsTopic: addonStreamProcessorTopic,
      createWidget: true,
      metricName: 'AddonStreamProcessorProcessor',
      namespace: metricNamespace,
      metricErrorName: 'CreateClientError',
      metricErrorNameTitle: 'Create Client Errors',
      metricSuccessName: 'CreateClientSuccess',
      metricSuccessNameTitle: 'Create Client Success',
      serviceName: lambdaConfig.POWERTOOLS_SERVICE_NAME,
      region: cdk.Stack.of(this).region,
    });

    serviceTableKMSKey.grantEncryptDecrypt(addonStreamProcessorLambda);

    this.serviceTable.grantReadWriteData(addonStreamProcessorLambda);

    addonStreamProcessorLambda.addEventSource(
      new lambdaEventSources.DynamoEventSource(this.addonTable, {
        startingPosition: lambda.StartingPosition.LATEST,
        batchSize: 10,
        retryAttempts: 1,
        reportBatchItemFailures: true,
      }),
    );

    this.scheduleQueue = new sqs.Queue(this, 'ReportProcessingQueue', {
      queueName: `${stage}-snow-report-processing-schedule-queue`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      visibilityTimeout: cdk.Duration.minutes(1),
      enforceSSL: true,
      deadLetterQueue: {
        maxReceiveCount: 3,
        queue: new sqs.Queue(this, 'ReportProcessingQueueDLQ', {
          queueName: `${stage}-snow-report-processing-dlq`,
          enforceSSL: true,
          removalPolicy: cdk.RemovalPolicy.DESTROY,
          visibilityTimeout: cdk.Duration.minutes(1),
        }),
      },
    });

    this.scheduleDeadLetterQueue = new sqs.Queue(
      this,
      'ReportProcessingDeadLetterQueue',
      {
        queueName: `${stage}-snow-report-processing-dead-letter-queue`,
        enforceSSL: true,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
      },
    );

    const snowServiceTopic = new sns.Topic(this, 'SnowServiceAlarmTopic', {
      displayName: `${stage} Snow Service Error Alarm Topic`,
      topicName: `${stage}-snow-service-error-alarm-topic`,
    });

    if (
      stage === Stage.develop ||
      stage === Stage.test ||
      stage === Stage.staging ||
      stage === Stage.prod
    ) {
      snowServiceTopic.addSubscription(
        new snsSubs.EmailSubscription(engineeringTeamEmailGroup),
      );
    }

    const snowServiceLambdaApplication = new codeDeploy.LambdaApplication(
      this,
      'SnowServiceApplication',
      {
        applicationName: `snow-service-lambda-app-${stage}`,
      },
    );

    const { lambda: snowServiceLambda, widgets: snowServiceWidgets } =
      new ProgressiveLambda(this, 'SnowServiceLambda', {
        functionName: `snow-service-lambda-${stage}`,
        runtime: lambda.Runtime.NODEJS_20_X,
        entry: path.join(
          __dirname,
          './src/adapters/primary/snow-service/snow-service.adapter.ts',
        ),
        memorySize: 1024,
        handler: 'handler',
        description: 'snow service lambdalith',
        architecture: lambda.Architecture.ARM_64,
        tracing: lambda.Tracing.ACTIVE,
        environment: {
          ...lambdaConfig,
          ADDON_TABLE_NAME: addonTableName,
          FORGE_TABLE_NAME: forgeTableName,
          INSTALLATION_TABLE_NAME: installationTableName,
          SERVICE_TABLE_NAME: this.serviceTable.tableName,
          ACCOUNT_ID: account,
          REGION: region,
          DEVELOPMENT_MODE: [
            Stage.staging,
            Stage.prod,
            Stage.test,
            Stage.develop,
          ].includes(stage)
            ? 'false'
            : 'true',
        },
        stageName: stage,
        application: snowServiceLambdaApplication,
        deploymentConfig:
          stage === Stage.staging || stage === Stage.prod
            ? codeDeploy.LambdaDeploymentConfig.CANARY_10PERCENT_5MINUTES
            : codeDeploy.LambdaDeploymentConfig.ALL_AT_ONCE,
        alarmEnabled: true,
        snsTopic: snowServiceTopic,
        createWidget: true,
        metricName: 'SnowService',
        namespace: metricNamespace,
        metricErrorName: 'SnowServiceError',
        metricErrorNameTitle: 'Snow Service Errors',
        metricSuccessName: 'SnowServiceSuccess',
        metricSuccessNameTitle: 'Snow Service Success',
        serviceName: lambdaConfig.POWERTOOLS_SERVICE_NAME,
        region: cdk.Stack.of(this).region,
        bundling: {
          minify: true,
          externalModules: ['@aws-sdk/*'],
          commandHooks: {
            afterBundling: (inputDir: string, outputDir: string): string[] => [
              `cp ${inputDir}/atlassian-connect.json ${outputDir}`,
              `cp ${inputDir}/config.json ${outputDir}`,
              `cp -r ${inputDir}/stateless/src/public ${outputDir}`,
              `cp -r ${inputDir}/stateless/src/views ${outputDir}`,
            ],
            beforeBundling: (
              inputDir: string,
              outputDir: string,
            ): string[] => [],
            beforeInstall: (
              inputDir: string,
              outputDir: string,
            ): string[] => [],
          },
        },
      });

    createDashboard && this.addWidgets(snowServiceWidgets);

    serviceTableKMSKey.grantEncryptDecrypt(snowServiceLambda);

    this.serviceTable.grantReadWriteData(snowServiceLambda);

    this.serviceTable.grantReadWriteData(snowServiceLambda);

    const scheduleGroup = new scheduler.CfnScheduleGroup(
      this,
      'ReportScheduleGroup',
      {
        name: `${stage}-snow-report-schedule-group`,
      },
    );

    const launchRole = new iam.Role(this, 'SchedulerRole', {
      assumedBy: new iam.ServicePrincipal('scheduler.amazonaws.com'),
    });
    new iam.Policy(this, 'SchedulePolicy', {
      policyName: 'ScheduleToSendSqSMessage',
      roles: [launchRole],
      statements: [
        new iam.PolicyStatement({
          effect: iam.Effect.ALLOW,
          actions: [
            'sqs:SendMessage',
            'sqs:GetQueueAttributes',
            'sqs:GetQueueUrl',
          ],
          resources: [this.scheduleQueue.queueArn],
        }),
      ],
    });

    const streamProcessorTopic = new sns.Topic(
      this,
      'StreamProcessorAlarmTopic',
      {
        displayName: `${stage} Stream Processor Error Alarm Topic`,
        topicName: `${stage}-snow-stream-processor-error-alarm-topic`,
      },
    );

    if (
      stage === Stage.develop ||
      stage === Stage.test ||
      stage === Stage.staging ||
      stage === Stage.prod
    ) {
      streamProcessorTopic.addSubscription(
        new snsSubs.EmailSubscription(engineeringTeamEmailGroup),
      );
    }
    const streamProcessorLambdaApplication = new codeDeploy.LambdaApplication(
      this,
      'StreamProcessorApplication',
      {
        applicationName: `stream-processor-lambda-app-${stage}`,
      },
    );

    const {
      lambda: snowStreamProcessorLambda,
      widgets: snowStreamProcessorWidgets,
    } = new ProgressiveLambda(this, 'StreamProcessorLambda', {
      functionName: `${stage}-snow-stream-processor`,
      runtime: lambda.Runtime.NODEJS_20_X,
      entry: path.join(
        __dirname,
        '../stateless/src/adapters/primary/stream-processor/stream-processor.adapter.ts',
      ),
      memorySize: 1024,
      handler: 'handler',
      tracing: lambda.Tracing.ACTIVE,
      bundling: {
        minify: true,
        sourceMap: true,
        externalModules: ['@aws-sdk/*'],
      },
      environment: {
        ...lambdaConfig,
        SCHEDULE_GROUP_NAME: scheduleGroup.name as string,
        SCHEDULE_ROLE_ARN: launchRole.roleArn,
        QUEUE_ARN: this.scheduleQueue.queueArn,
        DEAD_LETTER_QUEUE_ARN: this.scheduleDeadLetterQueue.queueArn,
        SERVICE_TABLE_NAME: this.serviceTable.tableName,
        ACCOUNT_ID: account,
        REGION: region,
      },
      stageName: stage,
      application: streamProcessorLambdaApplication,
      deploymentConfig:
        stage === Stage.staging || stage === Stage.prod
          ? codeDeploy.LambdaDeploymentConfig.CANARY_10PERCENT_5MINUTES
          : codeDeploy.LambdaDeploymentConfig.ALL_AT_ONCE,
      alarmEnabled: true,
      snsTopic: streamProcessorTopic,
      createWidget: true,
      metricName: 'Process',
      namespace: metricNamespace,
      metricErrorName: 'ProcessStreamError',
      metricErrorNameTitle: 'Stream Process Errors',
      metricSuccessName: 'ProcessStreamSuccess',
      metricSuccessNameTitle: 'Stream Process Success',
      serviceName: lambdaConfig.POWERTOOLS_SERVICE_NAME,
      region: cdk.Stack.of(this).region,
      initialPolicy: [
        new iam.PolicyStatement({
          actions: [
            'scheduler:GetSchedule',
            'scheduler:CreateSchedule',
            'scheduler:DeleteSchedule',
            'scheduler:UpdateSchedule',
            'iam:PassRole',
            'scheduler:CreateScheduleGroup',
          ],
          resources: ['*'],
        }),
      ],
    });
    createDashboard && this.addWidgets(snowStreamProcessorWidgets);

    this.serviceTable.grantReadWriteData(snowStreamProcessorLambda);

    snowStreamProcessorLambda.addEventSource(
      new lambdaEventSources.DynamoEventSource(this.serviceTable, {
        startingPosition: lambda.StartingPosition.LATEST,
        batchSize: 10,
        retryAttempts: 1,
        reportBatchItemFailures: true,
        filters: [
          lambda.FilterCriteria.filter({
            dynamodb: {
              Keys: {
                pk: {
                  S: lambda.FilterRule.beginsWith('CLIENT#'),
                },
                sk: {
                  S: lambda.FilterRule.beginsWith('REPORT#'),
                },
              },
            },
          }),
          lambda.FilterCriteria.filter({
            dynamodb: {
              $or: [
                {
                  NewImage: {
                    type: {
                      S: lambda.FilterRule.isEqual('REPORT'),
                    },
                  },
                },
                {
                  OldImage: {
                    type: {
                      S: lambda.FilterRule.isEqual('REPORT'),
                    },
                  },
                },
              ],
            },
          }),
        ],
      }),
    );

    props.addonTable.grantReadWriteData(snowServiceLambda);
    props.installationTable.grantReadWriteData(snowServiceLambda);
    props.forgeTable.grantReadWriteData(snowServiceLambda);

    const defaultCorsPreflightOptions: apigw.CorsOptions = {
      allowOrigins: apigw.Cors.ALL_ORIGINS,
      allowCredentials: true,
      allowMethods: ['OPTIONS', 'POST', 'GET', 'PUT', 'DELETE', 'PATCH'],
      allowHeaders: ['*'],
    };

    const api = new RestApi(this, 'Api', {
      deploy: true,
      stageName: stage,
      description: `snow-api-${stage}`,
      defaultCorsPreflightOptions,
    }).api;
    api.applyRemovalPolicy(getRemovalPolicyFromStage(stage));

    const defaultIntegration = new apigw.LambdaIntegration(snowServiceLambda, {
      proxy: true,
    });

    api.root.addMethod('GET', defaultIntegration);

    api.root.addProxy({
      defaultCorsPreflightOptions,
      defaultIntegration: new apigw.LambdaIntegration(snowServiceLambda, {
        proxy: true,
      }),
    });

    const distributionAccessLogsBucket = new ApiCloudFrontDistribution(
      this,
      'ApiCloudFrontDistribution',
      {
        stageName: stage,
        domainName,
        apiSubDomain: generateApiSubDomain(stage),
        domainCertificateArn,
        api,
        enabled: true,
        comment: `${stage} api distribution`,
        priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      },
    ).accessLogsBucket;

    if (stage === Stage.prod || stage === Stage.staging) {
      const rules: CfnWebACL.RuleProperty[] = [
        {
          name: 'CRSRule',
          priority: 0,
          statement: {
            managedRuleGroupStatement: {
              name: 'AWSManagedRulesCommonRuleSet',
              vendorName: 'AWS',
            },
          },
          visibilityConfig: {
            cloudWatchMetricsEnabled: true,
            metricName: `${metricNamespace}-CRSRule`,
            sampledRequestsEnabled: true,
          },
          overrideAction: {
            none: {},
          },
        },
      ];

      const webACL = new CfnWebACL(this, 'WebACL', {
        scope: 'REGIONAL',
        defaultAction: { allow: {} },
        visibilityConfig: {
          cloudWatchMetricsEnabled: true,
          metricName: `${metricNamespace}-webACL`,
          sampledRequestsEnabled: true,
        },
        rules,
      });

      const webACLAssociation = new CfnWebACLAssociation(
        this,
        'WebACLAssociation',
        {
          webAclArn: webACL.attrArn,
          resourceArn: cdk.Fn.join('', [
            'arn:aws:apigateway:',
            cdk.Stack.of(this).region,
            '::/restapis/',
            api.restApiId,
            '/stages/',
            api.deploymentStage.stageName,
          ]),
        },
      );
      webACLAssociation.node.addDependency(api);
    }

    this.emailDeadLetterQueue = new sqs.Queue(this, 'EmailDeadLetterQueue', {
      queueName: `${stage}-snow-email-dead-letter-queue`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      enforceSSL: true,
    });

    this.emailQueue = new sqs.Queue(this, 'EmailQueue', {
      queueName: `${stage}-snow-email-queue`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      deadLetterQueue: {
        maxReceiveCount: 3,
        queue: this.emailDeadLetterQueue,
      },
      enforceSSL: true,
    });

    const queueProcessorTopic = new sns.Topic(
      this,
      'QueueProcessorAlarmTopic',
      {
        displayName: `${stage} Queue Processor Error Alarm Topic`,
        topicName: `${stage}-snow-queue-processor-error-alarm-topic`,
      },
    );

    if (
      stage === Stage.develop ||
      stage === Stage.test ||
      stage === Stage.staging ||
      stage === Stage.prod
    ) {
      queueProcessorTopic.addSubscription(
        new snsSubs.EmailSubscription(engineeringTeamEmailGroup),
      );
    }
    const queueProcessorLambdaApplication = new codeDeploy.LambdaApplication(
      this,
      'QueueProcessorApplication',
      {
        applicationName: `queue-processor-lambda-app-${stage}`,
      },
    );

    const { lambda: queueProcessorLambda, widgets: queueProcessorWidgets } =
      new ProgressiveLambda(this, 'QueueProcessorLambda', {
        functionName: `${stage}-snow-queue-processor`,
        runtime: lambda.Runtime.NODEJS_20_X,
        entry: path.join(
          __dirname,
          '../stateless/src/adapters/primary/queue-processor/queue-processor.adapter.ts',
        ),
        timeout: cdk.Duration.minutes(1),
        memorySize: 1024,
        handler: 'handler',
        tracing: lambda.Tracing.ACTIVE,
        bundling: {
          minify: true,
          sourceMap: true,
          externalModules: ['@aws-sdk/*'],
        },
        stageName: stage,
        application: queueProcessorLambdaApplication,
        deploymentConfig:
          stage === Stage.staging || stage === Stage.prod
            ? codeDeploy.LambdaDeploymentConfig.CANARY_10PERCENT_5MINUTES
            : codeDeploy.LambdaDeploymentConfig.ALL_AT_ONCE,
        alarmEnabled: true,
        snsTopic: queueProcessorTopic,
        createWidget: true,
        metricName: 'QueueProcessor',
        namespace: metricNamespace,
        metricErrorName: 'QueueProcessorError',
        metricErrorNameTitle: 'Queue Processor Errors',
        metricSuccessName: 'QueueProcessorSuccess',
        metricSuccessNameTitle: 'Queue Processor Success',
        serviceName: lambdaConfig.POWERTOOLS_SERVICE_NAME,
        region: cdk.Stack.of(this).region,
        environment: {
          EMAIL_QUEUE_URL: this.emailQueue.queueUrl,
          ATLASSIAN_AUTHORISATION_URL: atlassianAuthorizationUrl,
          SERVICE_TABLE_NAME: this.serviceTable.tableName,
          ACCOUNT_ID: account,
          REGION: region,
          SERVICE_TABLE_KMS_KEY: serviceTableKMSKey.keyArn,
          REPORT_BUCKET_NAME: this.reportBucket.bucketName,
          ...lambdaConfig,
        },
      });
    createDashboard && this.addWidgets(queueProcessorWidgets);

    this.reportBucket.grantWrite(queueProcessorLambda);

    serviceTableKMSKey.grantEncryptDecrypt(queueProcessorLambda);

    this.serviceTable.grantReadWriteData(queueProcessorLambda);
    this.emailQueue.grantSendMessages(queueProcessorLambda);

    queueProcessorLambda.addToRolePolicy(
      new iam.PolicyStatement({
        actions: [
          'bedrock:RetrieveAndGenerate',
          'bedrock:Retrieve',
          'bedrock:InvokeModel',
        ],
        resources: ['*'],
      }),
    );

    queueProcessorLambda.addEventSource(
      new lambdaEventSources.SqsEventSource(this.scheduleQueue, {
        batchSize: 10,
        maxConcurrency: 2,
        reportBatchItemFailures: true,
      }),
    );

    this.emailQueue.grantSendMessages(queueProcessorLambda);

    const emailProcessorTopic = new sns.Topic(
      this,
      'EmailProcessorAlarmTopic',
      {
        displayName: `${stage} Email Processor Error Alarm Topic`,
        topicName: `${stage}-snow-email-processor-error-alarm-topic`,
      },
    );

    if (
      stage === Stage.develop ||
      stage === Stage.test ||
      stage === Stage.staging ||
      stage === Stage.prod
    ) {
      emailProcessorTopic.addSubscription(
        new snsSubs.EmailSubscription(engineeringTeamEmailGroup),
      );
    }

    const emailProcessorLambdaApplication = new codeDeploy.LambdaApplication(
      this,
      'EmailProcessorApplication',
      {
        applicationName: `email-processor-lambda-app-${stage}`,
      },
    );

    const { lambda: emailProcessorLambda, widgets: emailProcessorWidgets } =
      new ProgressiveLambda(this, 'EmailProcessorLambda', {
        functionName: `${stage}-snow-email-processor`,
        runtime: lambda.Runtime.NODEJS_20_X,
        entry: path.join(
          __dirname,
          '../stateless/src/adapters/primary/email-processor/email-processor.adapter.ts',
        ),
        memorySize: 1024,
        handler: 'handler',
        tracing: lambda.Tracing.ACTIVE,
        bundling: {
          minify: true,
          sourceMap: true,
          externalModules: ['@aws-sdk/*'],
        },
        stageName: stage,
        application: emailProcessorLambdaApplication,
        deploymentConfig:
          stage === Stage.staging || stage === Stage.prod
            ? codeDeploy.LambdaDeploymentConfig.CANARY_10PERCENT_5MINUTES
            : codeDeploy.LambdaDeploymentConfig.ALL_AT_ONCE,
        alarmEnabled: true,
        snsTopic: emailProcessorTopic,
        createWidget: true,
        metricName: 'EmailProcessor',
        namespace: metricNamespace,
        metricErrorName: 'EmailEventProcessorError',
        metricErrorNameTitle: 'Email Processor Errors',
        metricSuccessName: 'EmailEventProcessorSuccess',
        metricSuccessNameTitle: 'Email Processor Success',
        serviceName: lambdaConfig.POWERTOOLS_SERVICE_NAME,
        region: cdk.Stack.of(this).region,
        environment: {
          ...lambdaConfig,
          FROM_EMAIL_ADDRESS: fromEmailAddress,
          SERVICE_TABLE_NAME: this.serviceTable.tableName,
          ACCOUNT_ID: account,
          REGION: region,
          REPORT_BUCKET_NAME: this.reportBucket.bucketName,
        },
      });
    createDashboard && this.addWidgets(emailProcessorWidgets);

    this.serviceTable.grantReadWriteData(emailProcessorLambda);

    this.serviceTable.grantReadWriteData(emailProcessorLambda);

    this.reportBucket.grantReadWrite(emailProcessorLambda);

    emailProcessorLambda.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['ses:SendEmail', 'ses:SendRawEmail'],
        resources: ['*'],
      }),
    );

    emailProcessorLambda.addEventSource(
      new lambdaEventSources.SqsEventSource(this.emailQueue, {
        batchSize: 10,
        maxConcurrency: 2,
        reportBatchItemFailures: true,
      }),
    );

    addTagsToStack(this, tags);

    Aspects.of(this).add(new AwsSolutionsChecks({ verbose: true }));
    cdk.Aspects.of(this).add(new RequiredTagsChecker(requiredTags));

    NagSuppressions.addResourceSuppressions(distributionAccessLogsBucket, [
      {
        id: 'AwsSolutions-S1',
        reason: 'This is the logging bucket for the CloudFront distribution',
      },
    ]);

    NagSuppressions.addResourceSuppressionsByPath(
      this,
      `/SnowStatelessStack-${stage}/Api/ApiApi/CloudWatchRole/Resource`,
      [
        {
          id: 'AwsSolutions-IAM4',
          reason:
            'This is the built in managed policy pushing logs to CloudWatch from API Gateway',
        },
      ],
    );

    NagSuppressions.addResourceSuppressionsByPath(
      this,
      `/SnowStatelessStack-${stage}/ReportProcessingDeadLetterQueue/Resource`,
      [
        {
          id: 'AwsSolutions-SQS3',
          reason: 'DLQ doesn`t need a DLQ',
        },
      ],
    );

    if (stage !== Stage.prod && stage !== Stage.staging) {
      NagSuppressions.addResourceSuppressionsByPath(
        this,
        `/SnowStatelessStack-${stage}/ApiTestHarness/ApiTestHarnessLambda/ServiceRole/Resource`,
        [
          {
            id: 'AwsSolutions-IAM4',
            reason: 'The test harness API is using managed policies.',
          },
        ],
      );

      NagSuppressions.addResourceSuppressionsByPath(
        this,
        `/SnowStatelessStack-${stage}/ApiTestHarness/ApiTestHarnessLambda/ServiceRole/DefaultPolicy/Resource`,
        [
          {
            id: 'AwsSolutions-IAM5',
            reason: 'The test harness API is using managed policies.',
          },
        ],
      );

      NagSuppressions.addResourceSuppressionsByPath(
        this,
        `/SnowStatelessStack-${stage}/ApiTestHarness/ApiTestHarnessDynamoDbTable/Resource`,
        [
          {
            id: 'AwsSolutions-DDB3',
            reason: 'The test harness API does not need PITR.',
          },
        ],
      );
    }

    for (const resource of [
      'QueueProcessorLambda',
      'StreamProcessorLambda',
      'EmailProcessorLambda',
      'SnowServiceLambda',
      'AddonStreamProcessorLambda',
    ]) {
      NagSuppressions.addResourceSuppressionsByPath(
        this,
        `/SnowStatelessStack-${stage}/${resource}/${resource}/ServiceRole/DefaultPolicy/Resource`,
        [
          {
            id: 'AwsSolutions-IAM5',
            reason:
              'The error is coming from the managed policy AWSLambdaBasicExecutionRole',
          },
        ],
      );

      NagSuppressions.addResourceSuppressionsByPath(
        this,
        `/SnowStatelessStack-${stage}/${resource}/${resource}/ServiceRole/Resource`,
        [
          {
            id: 'AwsSolutions-IAM4',
            reason:
              'The error is coming from the managed policy AWSLambdaBasicExecutionRole',
          },
        ],
      );

      NagSuppressions.addResourceSuppressionsByPath(
        this,
        `/SnowStatelessStack-${stage}/${resource}/${resource}CanaryDeployment/ServiceRole/Resource`,
        [
          {
            id: 'AwsSolutions-IAM4',
            reason:
              'The error is coming from the managed policy AWSLambdaBasicExecutionRole',
          },
        ],
      );
    }

    NagSuppressions.addStackSuppressions(this, [
      {
        id: 'AwsSolutions-APIG3',
        reason:
          'The authentication is done in the middleware on the function using the ACE framework',
      },
      {
        id: 'AwsSolutions-COG4',
        reason:
          'The authentication is done in the middleware on the function using the ACE framework',
      },
      {
        id: 'AwsSolutions-APIG4',
        reason:
          'The authentication is done in the middleware on the function using the ACE framework',
      },
      {
        id: 'AwsSolutions-APIG2',
        reason:
          'The request validation is done in the middleware on the function using the ACE framework',
      },
      {
        id: 'AwsSolutions-CFR2',
        reason:
          'The WAF has been added to API Gateway and not CloudFront - so it does exist',
      },
      {
        id: 'AwsSolutions-SNS2',
        reason: 'The SNS topic is used for error handling and monitoring',
      },
      {
        id: 'AwsSolutions-SNS3',
        reason: 'The SNS topic is used for error handling and monitoring',
      },
    ]);
  }
}
