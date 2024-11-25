import { deleteItem, upsert } from '@adapters/secondary/database-adapter';
import {
  deleteScheduledEvent,
  scheduleEvent,
} from '@adapters/secondary/schedule-events';
import { config } from '@config';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ReportAudit, ReportAuditStatuses } from '@dto/report-audit';
import { ValidationError } from '@errors/validation-error';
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

const createAuditRecord = (
  report: Report,
  status: ReportAuditStatuses,
): ReportAudit => {
  const id = uuid();
  const date = getISOString();
  return {
    id,
    pk: `REPORT#${report.id}`,
    sk: `REPORTAUDIT#${id}`,
    reportId: report.id,
    type: Entity.ReportAudit,
    status,
    created: date,
    updated: date,
  };
};

const handleUpsertAuditRecord = async (
  auditRecord: ReportAudit,
): Promise<void> => {
  schemaValidator(reportAuditSchema, auditRecord);
  await upsert<ReportAudit>(auditRecord, serviceTableName, auditRecord.id);
};

export async function processStreamUseCase(
  report: Report,
  action: 'create' | 'update' | 'delete',
): Promise<Report> {
  try {
    switch (action) {
      case 'create':
        const createdAuditRecord = createAuditRecord(
          report,
          ReportAuditStatuses.Created,
        );
        await handleUpsertAuditRecord(createdAuditRecord);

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

        const scheduledAuditRecord = createAuditRecord(
          report,
          ReportAuditStatuses.Scheduled,
        );
        await handleUpsertAuditRecord(scheduledAuditRecord);

        logger.info(
          `report scheduled for id ${report.id} for date ${report.reminderDate}`,
        );
        break;
      case 'update':
        // TODO - check if one exists before updating as it may be a one off
        await deleteScheduledEvent(report.id, scheduleGroupName);

        const amendedAuditRecord = createAuditRecord(
          report,
          ReportAuditStatuses.Amended,
        );

        await handleUpsertAuditRecord(amendedAuditRecord);

        // TODO - change this to an update event
        await scheduleEvent({
          eventId: report.id,
          event: report,
          destinationQueueArn,
          scheduleRoleArn,
          scheduleGroupName,
          destinationDeadLetterQueueArn,
          reportDate: report.reminderDate,
          enabled: true,
          reportDateCron: report.reminderDateCron ?? undefined,
        });

        logger.info(`Report updated and rescheduled for ID ${report.id}.`);
        break;
      case 'delete':
        await deleteScheduledEvent(report.id, scheduleGroupName);

        await deleteItem(serviceTableName, {
          pk: `CLIENT#${report.clientId}`,
          sk: `REPORT#${report.id}`,
        });

        const deletedAuditRecord = createAuditRecord(
          report,
          ReportAuditStatuses.Deleted,
        );
        await handleUpsertAuditRecord(deletedAuditRecord);

        logger.info(
          `Report and associated events deleted for ID ${report.id}.`,
        );
        break;
      default:
        throw new ValidationError(`action type not know: ${action}`);
    }
    return report;
  } catch (error) {
    logger.error(`error processing report: ${error}`);
    throw error;
  }
}
