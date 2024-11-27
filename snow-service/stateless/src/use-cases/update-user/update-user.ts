import { getById, upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { User } from '@dto/user';
import { ResourceNotFoundError } from '@errors/resource-not-found';

const serviceTableName = config.get('serviceTableName');

export const updateUser = async (
  clientId: string,
  userId: string,
  updatedUserData: User,
): Promise<User> => {
  const user = await getById<User>(
    {
      pk: `CLIENT#${clientId}`,
      sk: `USER#${userId}`,
    },
    serviceTableName,
  );

  if (!user) {
    throw new ResourceNotFoundError(`User not found for id ${user}`);
  }

  const updatedUser = { ...user, ...updatedUserData };

  await upsert<User>(updatedUser, serviceTableName, userId);

  return updatedUser;
};
