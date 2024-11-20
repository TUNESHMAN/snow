import { upsert } from '@adapters/secondary/database-adapter';
import { scheduleEvent } from '@adapters/secondary/schedule-events';
import { config } from '@config';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ReportAudit, ReportAuditStatuses } from '@dto/report-audit';
import { schema as reportAuditSchema } from '@schemas/report-audit';
import { getISOString, logger, schemaValidator } from '@shared';
import { v4 as uuid } from 'uuid';

const destinationQueueArn = config.get('destinationQueueArn');
const scheduleRoleArn = config.get('scheduleRoleArn');
const scheduleGroupName = config.get('scheduleGroupName');
const destinationDeadLetterQueueArn = config.get(
  'destinationDeadLetterQueueArn',
);
const serviceTableName = config.get('serviceTableName');

export async function processStreamUseCase(report: Report): Promise<Report> {
  const createdAuditRecordId = uuid();
  const createdDate = getISOString();

  const createdAuditRecord: ReportAudit = {
    id: createdAuditRecordId,
    pk: `USER#${report.userId}`,
    sk: `REPORT#${report.id}#REPORTAUDIT#${createdAuditRecordId}`,
    reportId: report.id,
    type: Entity.ReportAudit,
    status: ReportAuditStatuses.Created,
    created: createdDate,
    updated: createdDate,
  };

  schemaValidator(reportAuditSchema, createdAuditRecord);

  await upsert<ReportAudit>(
    createdAuditRecord,
    serviceTableName,
    createdAuditRecord.id,
  );

  await scheduleEvent({
    eventId: report.id,
    event: report,
    destinationQueueArn: destinationQueueArn,
    scheduleRoleArn: scheduleRoleArn,
    scheduleGroupName: scheduleGroupName,
    destinationDeadLetterQueueArn: destinationDeadLetterQueueArn,
    reportDate: report.reminderDate,
    enabled: true,
    reportDateCron: report.reminderDateCron
      ? report.reminderDateCron
      : undefined,
  });

  const scheduledAuditRecordId = uuid();
  const scheduledDate = getISOString();

  const scheduledAuditRecord: ReportAudit = {
    id: scheduledAuditRecordId,
    pk: `USER#${report.userId}`,
    sk: `REPORT#${report.id}#REPORTAUDIT#${scheduledAuditRecordId}`,
    reportId: report.id,
    type: Entity.ReportAudit,
    status: ReportAuditStatuses.Scheduled,
    created: scheduledDate,
    updated: scheduledDate,
  };

  schemaValidator(reportAuditSchema, createdAuditRecord);

  await upsert<ReportAudit>(
    scheduledAuditRecord,
    serviceTableName,
    scheduledAuditRecord.id,
  );

  logger.info(
    `report scheduled for id ${report.id} for date ${report.reminderDate}`,
  );

  return report;
}
