import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';

import { Construct } from 'constructs';

export interface AceStatefulStackProps extends cdk.StackProps {
  tableName: string;
}

export class AceStatefulStack extends cdk.Stack {
  public table: dynamodb.Table;
  public forgeTable: dynamodb.Table;
  public installationTable: dynamodb.Table;

  constructor(
    scope: Construct,
    id: string,
    props: AceStatefulStackProps
  ) {
    super(scope, id, props);

    // create the orders domain service dynamodb table
    this.table = new dynamodb.Table(this, 'TenantTable', {
      tableName: 'AddonSettings',
      partitionKey: { name: 'clientKey', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'key', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
    });

    this.forgeTable = new dynamodb.Table(this, 'ForgeTable', {
      tableName: 'ForgeSettings',
      partitionKey: { name: 'installationId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'key', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
    });

    this.installationTable = new dynamodb.Table(this, 'InstallationTable', {
      tableName: 'InstallationClientKeys',
      partitionKey: { name: 'installationId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
    });
  }
}
