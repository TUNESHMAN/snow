import { sendEmail } from '@adapters/secondary/email-adapter';
import { config } from '@config';
import { Report } from '@dto/report';
import { logger } from '@shared';
import { SQSRecord } from 'aws-lambda';

const fromEmailAddress = config.get('fromEmailAddress');

export async function emailProcessorUseCase(
  newEvent: SQSRecord,
): Promise<SQSRecord> {
  logger.debug(`processing scheduled report: ${JSON.stringify(newEvent)}`);

  const report = JSON.parse(newEvent.body) as Report;

  logger.info(`emailing scheduled report: ${report.id}`);

  // TODO - this will come from the Report entity
  const emailSubject = `report`;
  const emailBody = `This is a report.`;

  await sendEmail(
    fromEmailAddress,
    [report.userEmail],
    emailSubject,
    emailBody,
  );

  return newEvent;
}
