import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';

import { Aspects } from 'aws-cdk-lib';
import { AwsSolutionsChecks } from 'cdk-nag';
import { Construct } from 'constructs';
import { addTagsToStack, RequiredTagsChecker, Tags } from '../aspects';
import { requiredTags } from '../types';
import { getRemovalPolicyFromStage } from '../utils';

export interface SnowStatefulStackProps extends cdk.StackProps {
  stateful: {
    addonTableName: string;
    forgeTableName: string;
    installationTableName: string;
    serviceTableName: string;
  };
  shared: {
    stage: string;
  };
}

export class SnowStatefulStack extends cdk.Stack {
  public addonTable: dynamodb.Table;
  public forgeTable: dynamodb.Table;
  public installationTable: dynamodb.Table;
  public serviceTable: dynamodb.Table;

  constructor(scope: Construct, id: string, props: SnowStatefulStackProps) {
    super(scope, id, props);

    const {
      shared: { stage },
      stateful: {
        addonTableName,
        forgeTableName,
        installationTableName,
        serviceTableName,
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

    this.serviceTable = new dynamodb.Table(this, 'ServiceTable', {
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

    addTagsToStack(this, tags);

    Aspects.of(this).add(new AwsSolutionsChecks({ verbose: true }));
    cdk.Aspects.of(this).add(new RequiredTagsChecker(requiredTags));
  }
}
