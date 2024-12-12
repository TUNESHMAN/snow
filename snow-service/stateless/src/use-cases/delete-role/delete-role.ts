import {
  checkClientExists,
  deleteItem,
  getById,
} from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { RoleType } from '@dto/role-type';
import { ResourceNotFoundError } from '@errors/resource-not-found';

const serviceTableName = config.get('serviceTableName');

export const deleteRole = async (
  clientId: string,
  roleId: string,
): Promise<void> => {
  await checkClientExists(clientId, serviceTableName);

  const role = await getById<RoleType>(
    {
      pk: `CLIENT#${clientId}`,
      sk: `ROLE#${roleId}`,
    },
    serviceTableName,
  );

  if (!role) {
    throw new ResourceNotFoundError(`Role not found for Id ${roleId}`);
  }

  await deleteItem(serviceTableName, {
    pk: `CLIENT#${clientId}`,
    sk: `ROLE#${roleId}`,
  });
};
