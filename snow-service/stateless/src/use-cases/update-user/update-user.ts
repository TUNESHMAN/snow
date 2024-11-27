import { getById, upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { User } from '@dto/user';
import { ResourceNotFoundError } from '@errors/resource-not-found';

const serviceTableName = config.get('serviceTableName');

export const updateUser = async (
  clientId: string,
  userId: string,
  updatedUserData: Partial<User>,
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

  const allowedUpdates = {
    firstName: updatedUserData.firstName ?? user.firstName,
    surname: updatedUserData.surname ?? user.surname,
    email: updatedUserData.email ?? user.email,
    communicationPreferences:
      updatedUserData.communicationPreferences ?? user.communicationPreferences,
  };

  const updatedUser = { ...user, ...allowedUpdates };

  await upsert<User>(updatedUser, serviceTableName, userId);

  return updatedUser;
};
