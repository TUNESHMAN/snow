import { getById, upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Report } from '@dto/report';
import { ResourceNotFoundError } from '@errors/resource-not-found';
import { getISOString } from '@shared/date-utils';

const serviceTableName = config.get('serviceTableName');

export const updateReport = async (
  clientId: string,
  reportId: string,
  updatedReportData: Partial<Report>,
): Promise<Report> => {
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

  const updatedReport = { ...report, ...updatedReportData };

  updatedReport.updated = getISOString();

  await upsert<Report>(updatedReport, serviceTableName, reportId);

  return updatedReport;
};
