import { query } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Report } from '@dto/report';

const serviceTableName = config.get('serviceTableName');

export const listReports = async (clientId: string) => {
  const { items } = await query<Report>(
    serviceTableName,
    '#pk = :pk AND begins_with(#sk, :skPrefix)',
    { ':pk': `CLIENT#${clientId}`, ':skPrefix': 'REPORT#' },
    { '#pk': 'pk', '#sk': 'sk' },
    undefined,
    50,
    undefined,
    undefined,
    true,
    undefined,
    true,
  );
  return items;
};
