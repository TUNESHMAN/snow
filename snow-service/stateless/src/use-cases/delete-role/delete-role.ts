import { deleteItem } from '@adapters/secondary/database-adapter';
import { config } from '@config';

const serviceTableName = config.get('serviceTableName');

export const deleteRole = async (
  clientId: string,
  roleId: string,
): Promise<void> => {
  const pk = `CLIENT#${clientId}`;
  const sk = `ROLE#${roleId}`;

  await deleteItem(serviceTableName, { pk, sk });
};
