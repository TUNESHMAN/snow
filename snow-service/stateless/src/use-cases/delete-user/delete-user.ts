import {
  checkClientExists,
  checkUserAssociatedWithClient,
  deleteItem,
  getById,
} from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { User } from '@dto/user';
import { ResourceNotFoundError } from '@errors/resource-not-found';

const serviceTableName = config.get('serviceTableName');

export const deleteUser = async (
  clientId: string,
  userId: string,
): Promise<void> => {
  await checkClientExists(clientId, serviceTableName);

  await checkUserAssociatedWithClient(clientId, userId, serviceTableName);

  const user = await getById<User>(
    {
      pk: `CLIENT#${clientId}`,
      sk: `USER#${userId}`,
    },
    serviceTableName,
  );

  if (!user) {
    throw new ResourceNotFoundError(`User not found for Id ${userId}`);
  }

  await deleteItem(serviceTableName, {
    pk: `CLIENT#${clientId}`,
    sk: `USER#${userId}`,
  });
};
