import { Report } from '@dto/report';
import { logger } from '@shared';
import { SQSRecord } from 'aws-lambda';

export async function queueProcessorUseCase(
  newEvent: SQSRecord,
): Promise<SQSRecord> {
  logger.debug(`processing scheduled report: ${JSON.stringify(newEvent)}`);

  const report = JSON.parse(newEvent.body) as Report;

  logger.info(`processing scheduled report: ${report.id}`);

  // TODO - here we need to:
  // 1. Get data from Jira.
  // 2. Run it through Amazon Bedrock.
  // 3. Put the email onto the queue.

  return newEvent;
}
