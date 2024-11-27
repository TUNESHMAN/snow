import { getById, upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { User } from '@dto/user';
import { ResourceNotFoundError } from '@errors/resource-not-found';
import { CommsPreferences } from '@dto/communication-preferences';
import { ValidationError } from '@errors/validation-error';
import { schemaValidator } from '@shared/schema-validator';
import { schema as userSchema } from '@schemas/user';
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

  if (
    updatedUserData.communicationPreferences &&
    !updatedUserData.communicationPreferences.every((pref) =>
      Object.values(CommsPreferences).includes(pref as CommsPreferences),
    )
  ) {
    throw new ValidationError('Invalid communication preference(s) provided');
  }

  const allowedUpdates = {
    firstName: updatedUserData.firstName ?? user.firstName,
    surname: updatedUserData.surname ?? user.surname,
    email: updatedUserData.email ?? user.email,
    communicationPreferences:
      updatedUserData.communicationPreferences ?? user.communicationPreferences,
  };

  const updatedUser = { ...user, ...allowedUpdates };

  schemaValidator(userSchema, updatedUser);

  await upsert<User>(updatedUser, serviceTableName, userId);

  return updatedUser;
};
