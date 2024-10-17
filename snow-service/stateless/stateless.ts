import * as cdk from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigateway';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import { AwsSolutionsChecks, NagSuppressions } from 'cdk-nag';
import * as path from 'path';

import { Aspects } from 'aws-cdk-lib';
import { CfnWebACL, CfnWebACLAssociation } from 'aws-cdk-lib/aws-wafv2';
import { Construct } from 'constructs';
import { ApiCloudFrontDistribution, RestApi } from '../app-constructs';
import { addTagsToStack, RequiredTagsChecker, Tags } from '../aspects';
import { requiredTags } from '../types';
import { Stage } from '../types/stage';
import { generateApiSubDomain, getRemovalPolicyFromStage } from '../utils';

export interface SnowStatelessStackProps extends cdk.StackProps {
  shared: {
    stage: Stage;
    serviceName: string;
    metricNamespace: string;
    logging: {
      logLevel: 'DEBUG' | 'INFO' | 'ERROR';
      logEvent: 'true' | 'false';
    };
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
  addonTable: dynamodb.Table;
  forgeTable: dynamodb.Table;
  installationTable: dynamodb.Table;
  serviceTable: dynamodb.Table;
}

export class SnowStatelessStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: SnowStatelessStackProps) {
    super(scope, id, props);

    const {
      shared: { stage },
      stateful: { addonTableName, forgeTableName, installationTableName },
      stateless: {
        api: { domainCertificateArn, domainName },
      },
    } = props;

    const tags: Tags = {
      'snow:operations:StackId': 'Stateless',
      'snow:operations:ServiceId': `snow-${stage}-service`,
      'snow:operations:ApplicationId': `snow-${stage}`,
      'snow:cost-allocation:Owner': 'Leighton',
      'snow:cost-allocation:ApplicationId': `snow-${stage}`,
      'snow:cost-allocation:Environment': `${stage}`,
    };

    const serviceName = `SnowService-${stage}`;
    const metricNamespace = `SnowService-${stage}`;

    const lambdaConfig = {
      LOG_LEVEL: 'DEBUG',
      POWERTOOLS_LOGGER_LOG_EVENT: 'true',
      POWERTOOLS_LOGGER_SAMPLE_RATE: '1',
      POWERTOOLS_TRACE_ENABLED: 'enabled',
      POWERTOOLS_TRACER_CAPTURE_HTTPS_REQUESTS: 'true',
      POWERTOOLS_SERVICE_NAME: serviceName,
      POWERTOOLS_TRACER_CAPTURE_RESPONSE: 'true',
      POWERTOOLS_METRICS_NAMESPACE: metricNamespace,
    };

    const snowServiceLambda: nodeLambda.NodejsFunction =
      new nodeLambda.NodejsFunction(this, 'SnowServiceLambda', {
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
        },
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
        apiSubDomain: generateApiSubDomain(stage, domainName),
        domainCertificateArn,
        api,
        enabled: true,
        comment: `${stage} api distribution`,
        priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      },
    ).accessLogsBucket;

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
      `/SnowStatelessStack-${stage}/SnowServiceLambda/ServiceRole/DefaultPolicy/Resource`,
      [
        {
          id: 'AwsSolutions-IAM5',
          reason: 'This is the built in managed policy for x-ray',
        },
      ],
    );

    NagSuppressions.addResourceSuppressionsByPath(
      this,
      `/SnowStatelessStack-${stage}/SnowServiceLambda/ServiceRole/Resource`,
      [
        {
          id: 'AwsSolutions-IAM4',
          reason: 'This is the built in managed policy for x-ray',
        },
      ],
    );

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
    ]);
  }
}
