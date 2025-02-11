const convict = require('convict');

export const config = convict({
  region: {
    doc: 'The region we are deploying to',
    format: String,
    default: '',
    env: 'REGION',
  },
  accountId: {
    doc: 'The account ID we are deploying to',
    format: String,
    default: '',
    env: 'ACCOUNT_ID',
  },
  serviceTableName: {
    doc: 'The database table where we store our main service data',
    format: String,
    default: '',
    env: 'SERVICE_TABLE_NAME',
  },
  serviceTableKMSKey: {
    doc: 'The kms key used by the service table',
    format: String,
    default: '',
    env: 'SERVICE_TABLE_KMS_KEY',
  },
  addonTableName: {
    doc: 'The database table where we store addons',
    format: String,
    default: '',
    env: 'ADDON_TABLE_NAME',
  },
  forgeTableName: {
    doc: 'The database table where we store forge config',
    format: String,
    default: '',
    env: 'FORGE_TABLE_NAME',
  },
  installationTableName: {
    doc: 'The database table where we store installations information',
    format: String,
    default: '',
    env: 'INSTALLATION_TABLE_NAME',
  },
  destinationQueueArn: {
    doc: 'The destination sqs queue arn',
    default: '',
    env: 'QUEUE_ARN',
    nullable: false,
  },
  destinationDeadLetterQueueArn: {
    doc: 'The destination sqs dead letter queue arn',
    default: '',
    env: 'DEAD_LETTER_QUEUE_ARN',
    nullable: false,
  },
  scheduleRoleArn: {
    doc: 'The schedule role arn',
    default: '',
    env: 'SCHEDULE_ROLE_ARN',
    nullable: false,
  },
  scheduleGroupName: {
    doc: 'The schedule group name',
    default: '',
    env: 'SCHEDULE_GROUP_NAME',
    nullable: false,
  },
  fromEmailAddress: {
    doc: 'The from email address for sending of emails',
    default: '',
    env: 'FROM_EMAIL_ADDRESS',
    nullable: false,
  },
  emailQueueUrl: {
    doc: 'The queue url of the email queue',
    default: '',
    env: 'EMAIL_QUEUE_URL',
    nullable: false,
  },
  atlassianAuthorizationUrl: {
    doc: 'The url of the Atlassian OAuth 2.0 authorisation server',
    default: '',
    env: 'ATLASSIAN_AUTHORISATION_URL',
    nullable: false,
  },
  bedrockModelId: {
    doc: 'The modelId we are using for bedrock',
    format: String,
    default: 'anthropic.claude-3-haiku-20240307-v1:0',
  },
  bedrockVersion: {
    doc: 'The anthropic version',
    format: String,
    default: 'bedrock-2023-05-31',
  },
  lambdaTaskRoot: {
    doc: 'The path to the Lambda function code',
    default: '',
    env: 'LAMBDA_TASK_ROOT',
    nullable: false,
  },
  reportBucketName: {
    doc: 'The report bucket name',
    format: String,
    default: '',
    env: 'REPORT_BUCKET_NAME',
  },
  developmentMode: {
    doc: 'whether or not we are in development mode',
    format: Boolean,
    default: false,
    env: 'DEVELOPMENT_MODE',
  },
  stageName: {
    doc: 'the stage name of the deployment',
    format: String,
    default: '',
    env: 'STAGE_NAME',
  },
}).validate({ allowed: 'strict' });
