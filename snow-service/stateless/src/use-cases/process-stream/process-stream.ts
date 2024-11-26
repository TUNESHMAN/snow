import {
  deleteItem,
  getById,
  upsert,
} from '@adapters/secondary/database-adapter';
import {
  deleteScheduledEvent,
  getScheduledEvent,
  scheduleEvent,
  updateScheduledEvent,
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
        const scheduleToUpdateExists = await getScheduledEvent(
          report.id,
          scheduleGroupName,
        );

        if (scheduleToUpdateExists) {
          logger.debug(
            `scheduled event already exists for reportId: ${report.id}, so updating it`,
          );

          await updateScheduledEvent({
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
        } else {
          logger.debug(
            `scheduled event does not exist for reportId: ${report.id}, so creating it`,
          );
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
        }

        const amendedAuditRecord = createAuditRecord(
          report,
          ReportAuditStatuses.Amended,
        );

        await handleUpsertAuditRecord(amendedAuditRecord);
        logger.info(`Report updated and rescheduled for ID ${report.id}.`);
        break;
      case 'delete':
        const scheduleToDeleteExists = await getScheduledEvent(
          report.id,
          scheduleGroupName,
        );

        if (scheduleToDeleteExists) {
          logger.debug(
            `schedule exists with reportId: ${report.id}, so deleting it`,
          );

          await deleteScheduledEvent(report.id, scheduleGroupName);
        } else {
          logger.debug(
            `schedule does not exist with reportId: ${report.id}, so ignoring it`,
          );
        }

        let reportRecordExists;

        try {
          reportRecordExists = await getById<Report>(
            {
              pk: `CLIENT#${report.clientId}`,
              sk: `REPORT#${report.id}`,
            },
            serviceTableName,
          );
        } catch (error) {
          logger.debug(`item not found as it has already been deleted`);
        }

        if (reportRecordExists) {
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
        }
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
