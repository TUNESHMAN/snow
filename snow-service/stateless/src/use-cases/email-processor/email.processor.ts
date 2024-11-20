import { upsert } from '@adapters/secondary/database-adapter';
import { sendEmail } from '@adapters/secondary/email-adapter';
import { config } from '@config';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ReportAudit, ReportAuditStatuses } from '@dto/report-audit';
import { ValidationError } from '@errors/validation-error';
import { schema as reportAuditSchema } from '@schemas/report-audit';
import { getISOString, logger, schemaValidator } from '@shared';
import { SQSRecord } from 'aws-lambda';
import { v4 as uuid } from 'uuid';

const serviceTableName = config.get('serviceTableName');
const fromEmailAddress = config.get('fromEmailAddress');

export async function emailProcessorUseCase(
  newEvent: SQSRecord,
): Promise<SQSRecord> {
  logger.debug(`processing scheduled report: ${JSON.stringify(newEvent)}`);

  const report = JSON.parse(newEvent.body) as Report;

  logger.info(`emailing scheduled report: ${report.id}`);

  if (report.sendEmail) {
    const emailBody = report.content;
    const emailSubject = report.emailSubject;
    if (!emailBody) {
      throw new ValidationError('no email body');
    }

    logger.debug(
      `sending email as sendEmail prop is ${report.sendEmail} for report ${report.id}`,
    );
    if (!emailBody) {
      throw new ValidationError('no email body');
    }
    await sendEmail(
      fromEmailAddress,
      [report.userEmail],
      emailSubject,
      emailBody,
    );
  } else {
    logger.debug(
      `not sending email as sendEmail prop is ${report.sendEmail} for report ${report.id}`,
    );
  }

  const emailedAuditRecordId = uuid();
  const emailedDate = getISOString();

  const emailedAuditRecord: ReportAudit = {
    id: emailedAuditRecordId,
    pk: `USER#${report.userId}`,
    sk: `REPORT#${report.id}#REPORTAUDIT#${emailedAuditRecordId}`,
    reportId: report.id,
    type: Entity.ReportAudit,
    status: ReportAuditStatuses.Emailed,
    created: emailedDate,
    updated: emailedDate,
  };

  schemaValidator(reportAuditSchema, emailedAuditRecord);

  await upsert<ReportAudit>(
    emailedAuditRecord,
    serviceTableName,
    emailedAuditRecord.id,
  );

  return newEvent;
}
