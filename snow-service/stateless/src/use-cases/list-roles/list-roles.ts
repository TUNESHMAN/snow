import { query } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { RoleType } from '@dto/role-type';

const serviceTableName = config.get('serviceTableName');

export const listRoles = async (clientKey: string) => {
  const { items } = await query<RoleType>(
    serviceTableName,
    '#pk = :pk AND begins_with(#sk, :skPrefix)',
    { ':pk': `CLIENT#${clientKey}`, ':skPrefix': 'ROLE#' },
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
