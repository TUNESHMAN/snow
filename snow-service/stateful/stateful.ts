import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';

import { Construct } from 'constructs';
import { addTagsToStack, Tags } from '../aspects';
import { getRemovalPolicyFromStage } from '../utils';

export interface SnowStatefulStackProps extends cdk.StackProps {
  stateful: {
    addonTableName: string;
    forgeTableName: string;
    installationTableName: string;
  };
  shared: {
    stage: string;
  };
}

export class SnowStatefulStack extends cdk.Stack {
  public addonTable: dynamodb.Table;
  public forgeTable: dynamodb.Table;
  public installationTable: dynamodb.Table;

  constructor(scope: Construct, id: string, props: SnowStatefulStackProps) {
    super(scope, id, props);

    const {
      shared: { stage },
      stateful: { addonTableName, forgeTableName, installationTableName },
    } = props;

    const tags: Tags = {
      'snow:operations:StackId': 'Stateless',
      'snow:operations:ServiceId': `snow-${stage}-service`,
      'snow:operations:ApplicationId': `snow-${stage}`,
      'snow:cost-allocation:Owner': 'Leighton',
      'snow:cost-allocation:ApplicationId': `snow-${stage}`,
      'snow:cost-allocation:Environment': `${stage}`,
    };

    // create the orders domain service dynamodb table
    this.addonTable = new dynamodb.Table(this, 'TenantTable', {
      tableName: addonTableName,
      partitionKey: { name: 'clientKey', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'key', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      removalPolicy: getRemovalPolicyFromStage(stage),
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
    });

    addTagsToStack(this, tags);
  }
}
