import {
  checkClientExists,
  getById,
} from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Report } from '@dto/report';
import { ResourceNotFoundError } from '@errors/resource-not-found';

const serviceTableName = config.get('serviceTableName');

export const getReport = async (
  clientId: string,
  reportId: string,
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
    throw new ResourceNotFoundError(`Report not found for Id ${reportId}`);
  }
  return report;
};
