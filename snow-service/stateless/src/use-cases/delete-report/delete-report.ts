import {
  checkClientExists,
  deleteItem,
  getById,
} from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { ResourceNotFoundError } from '@errors/resource-not-found';

const serviceTableName = config.get('serviceTableName');

export const deleteReport = async (
  clientId: string,
  reportId: string,
): Promise<void> => {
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

  await deleteItem(serviceTableName, {
    pk: `CLIENT#${clientId}`,
    sk: `REPORT#${reportId}`,
  });
};
