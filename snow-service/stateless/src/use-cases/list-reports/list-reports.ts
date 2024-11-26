import { query } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Report } from '@dto/report';

const serviceTableName = config.get('serviceTableName');

export const listReports = async (clientId: string) => {
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const { items } = await query<Report>(
    serviceTableName,
    '#pk = :pk AND begins_with(#sk, :skPrefix)',
    { ':pk': `CLIENT#${clientId}`, ':skPrefix': 'REPORT#' },
    { '#pk': 'pk', '#sk': 'sk', '#TTL': 'TTL' },
    undefined,
    50,
    '(#TTL > :currentTimestamp OR attribute_not_exists(#TTL))',
    { ':currentTimestamp': currentTimestamp },
    true,
    undefined,
    true,
  );
  return items;
};
