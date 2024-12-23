import {
  checkClientExists,
  checkUserAssociatedWithClient,
  getById,
  upsert,
} from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Report } from '@dto/report';
import { ResourceNotFoundError } from '@errors/resource-not-found';
import { schema as reportSchema } from '@schemas/report';
import { getISOString } from '@shared/date-utils';
import { logger } from '@shared/logger';
import { schemaValidator } from '@shared/schema-validator';

const serviceTableName = config.get('serviceTableName');

export const updateReport = async (
  clientId: string,
  reportId: string,
  updatedReportData: Partial<Report>,
): Promise<Report> => {
  await checkClientExists(clientId, serviceTableName);

  const report = await getById<Report>(
    {
      pk: `CLIENT#${clientId}`,
      sk: `REPORT#${reportId}`,
    },
    serviceTableName,
  );

  if (!report) {
    throw new ResourceNotFoundError(`Report not found for id ${reportId}`);
  }

  if (updatedReportData.userId && updatedReportData.userId !== report.userId) {
    await checkUserAssociatedWithClient(
      clientId,
      updatedReportData.userId,
      serviceTableName,
    );
  } else {
    await checkUserAssociatedWithClient(
      clientId,
      report.userId,
      serviceTableName,
    );
  }

  const updatedReport = { ...report, ...updatedReportData };

  const ttl = !report.reminderDateCron
    ? Math.floor((new Date().getTime() + 60 * 1000) / 1000)
    : undefined;

  if (ttl) {
    logger.debug(
      `TTL set as ${ttl} for one off scheduled report with id ${reportId}`,
    );
  } else {
    logger.debug(
      `Recurring report schedule of ${report.reminderDateCron} set for report ${reportId}`,
    );
  }

  updatedReport.updated = getISOString();
  updatedReport.TTL = ttl;

  schemaValidator(reportSchema, updatedReport);

  await upsert<Report>(updatedReport, serviceTableName, reportId);

  return updatedReport;
};
