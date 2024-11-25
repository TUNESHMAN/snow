import { query } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { User } from '@dto/user';

const serviceTableName = config.get('serviceTableName');

export const listUsers = async (clientKey: string) => {
  const { items } = await query<User>(
    serviceTableName,
    '#pk = :pk AND begins_with(#sk, :skPrefix)',
    { ':pk': `CLIENT#${clientKey}`, ':skPrefix': 'USER#' },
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
