import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';

import { Aspects } from 'aws-cdk-lib';
import * as s3Deploy from 'aws-cdk-lib/aws-s3-deployment';
import { AwsSolutionsChecks, NagSuppressions } from 'cdk-nag';
import { Construct } from 'constructs';
import { addTagsToStack, RequiredTagsChecker, Tags } from '../aspects';
import { requiredTags, Stage } from '../types';
import { getRemovalPolicyFromStage } from '../utils';

export interface SnowStatefulStackProps extends cdk.StackProps {
  stateful: {
    addonTableName: string;
    forgeTableName: string;
    installationTableName: string;
    serviceTableName: string;
    reportBucketName: string;
  };
  shared: {
    stage: Stage;
    dataPath?: string
  };
}

export class SnowStatefulStack extends cdk.Stack {
  public addonTable: dynamodb.Table;
  public forgeTable: dynamodb.Table;
  public installationTable: dynamodb.Table;
  public serviceTable: dynamodb.Table;
  public reportBucket: s3.Bucket;

  constructor(scope: Construct, id: string, props: SnowStatefulStackProps) {
    super(scope, id, props);

    const {
      shared: { stage, dataPath },
      stateful: {
        addonTableName,
        forgeTableName,
        installationTableName,
        serviceTableName,
        reportBucketName,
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

    const reportsAccessLogsBucket = new s3.Bucket(
      this,
      `ReportBucketAccessLogs`,
      {
        bucketName: `${reportBucketName}-access-logs`,
        objectOwnership: s3.ObjectOwnership.OBJECT_WRITER,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
        enforceSSL: true,
      },
    );

    this.reportBucket = new s3.Bucket(this, 'ReportBucket', {
      autoDeleteObjects: true,
      bucketName: reportBucketName,
      objectOwnership: s3.ObjectOwnership.OBJECT_WRITER,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      enforceSSL: true,
      serverAccessLogsBucket: reportsAccessLogsBucket,
    });

    this.reportBucket.addLifecycleRule({
      enabled: true,
      expiration: cdk.Duration.days(7),
    });
    let importSource;
    let deployment;

    this.addonTable = new dynamodb.Table(this, 'TenantTable', {
      tableName: addonTableName,
      partitionKey: { name: 'clientKey', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'key', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: getRemovalPolicyFromStage(stage),
      pointInTimeRecovery: true,
      stream: dynamodb.StreamViewType.NEW_AND_OLD_IMAGES,
    });

    this.forgeTable = new dynamodb.Table(this, 'ForgeTable', {
      tableName: forgeTableName,
      partitionKey: {
        name: 'installationId',
        type: dynamodb.AttributeType.STRING,
      },
      sortKey: { name: 'key', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: getRemovalPolicyFromStage(stage),
      pointInTimeRecovery: true,
    });


    this.installationTable = new dynamodb.Table(this, 'InstallationTable', {
      tableName: installationTableName,
      partitionKey: {
        name: 'installationId',
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: getRemovalPolicyFromStage(stage),
      pointInTimeRecovery: true,
    });


    if (![
      Stage.staging,
      Stage.prod,
      Stage.test,
      Stage.develop,
    ].includes(stage)) {
      if (!dataPath) {
        throw new Error('dataPath is required when son ephemeral environment');
      }

      const bucket = new s3.Bucket(this, 'Bucket', {
        bucketName: `${reportBucketName}-deployment`,
        autoDeleteObjects: true,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
        objectOwnership: s3.ObjectOwnership.OBJECT_WRITER,
        enforceSSL: true,
        serverAccessLogsBucket: reportsAccessLogsBucket,
      });

      deployment = new s3Deploy.BucketDeployment(this, 'BucketDeployment', {
        sources: [s3Deploy.Source.asset(dataPath)],
        destinationBucket: bucket,
      });

      importSource = {
        bucket,
        inputFormat: dynamodb.InputFormat.dynamoDBJson(),
        compressionType: dynamodb.InputCompressionType.NONE,
      };

      deployment.node.addDependency(bucket);
    }

    this.serviceTable = new dynamodb.Table(this, 'ServiceTable', {
      importSource: ![
        Stage.staging,
        Stage.prod,
        Stage.test,
        Stage.develop,
      ].includes(stage) ? importSource : undefined,
      tableName: serviceTableName,
      partitionKey: {
        name: 'pk',
        type: dynamodb.AttributeType.STRING,
      },
      sortKey: {
        name: 'sk',
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: getRemovalPolicyFromStage(stage),
      pointInTimeRecovery: true,
      stream: dynamodb.StreamViewType.NEW_AND_OLD_IMAGES,
      timeToLiveAttribute: 'TTL',
    });

    this.serviceTable.addGlobalSecondaryIndex({
      indexName: `${serviceTableName}-type-by-report-id-gsi`,
      partitionKey: {
        name: 'reportId',
        type: dynamodb.AttributeType.STRING,
      },
      sortKey: {
        name: 'type',
        type: dynamodb.AttributeType.STRING,
      },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    if (![
      Stage.staging,
      Stage.prod,
      Stage.test,
      Stage.develop,
    ].includes(stage)) {
      this.serviceTable.node.addDependency(deployment as s3Deploy.BucketDeployment);
    }


    addTagsToStack(this, tags);

    Aspects.of(this).add(new AwsSolutionsChecks({ verbose: true }));
    cdk.Aspects.of(this).add(new RequiredTagsChecker(requiredTags));

    if (![
      Stage.staging,
      Stage.prod,
      Stage.test,
      Stage.develop,
    ].includes(stage)) {
      NagSuppressions.addStackSuppressions(this, [
        {
          id: 'AwsSolutions-IAM5',
          reason:
            'Dont check on s3 deployment bucket installation role',
        },
        {
          id: 'AwsSolutions-IAM4',
          reason:
            'Dont check on s3 deployment bucket installation role',
        },
        {
          id: 'AwsSolutions-L1',
          reason:
            'Dont check on s3 deployment bucket installation role',
        },
      ])
    }
  }
}
