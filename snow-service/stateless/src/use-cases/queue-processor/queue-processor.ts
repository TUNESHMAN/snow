import { publishMessage } from '@adapters/secondary/queue-adapter';
import { Report } from '@dto/report';
import { logger } from '@shared';
import { SQSRecord } from 'aws-lambda';
import { config } from '@config';
import { invokeBedrockApi } from '@adapters/secondary/bedrock-adapter';
const emailQueueUrl = config.get('emailQueueUrl');

export async function queueProcessorUseCase(
  newEvent: SQSRecord,
): Promise<SQSRecord> {
  logger.debug(`processing scheduled report: ${JSON.stringify(newEvent)}`);

  const report = JSON.parse(newEvent.body) as Report;

  logger.info(`processing scheduled report: ${report.id}`);

  // TODO - here we need to:
  // 1. Get data from Jira.

  // 2. Run it through Amazon Bedrock.

  await publishMessage(emailQueueUrl, report);

  return newEvent;
}
