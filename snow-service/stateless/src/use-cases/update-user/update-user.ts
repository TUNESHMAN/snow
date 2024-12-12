import {
  checkClientExists,
  checkUserAssociatedWithClient,
  upsert,
} from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { CommsPreferences } from '@dto/communication-preferences';
import { User } from '@dto/user';
import { ValidationError } from '@errors/validation-error';
import { schema as userSchema } from '@schemas/user';
import { getISOString } from '@shared/date-utils';
import { schemaValidator } from '@shared/schema-validator';
const serviceTableName = config.get('serviceTableName');

export const updateUser = async (
  clientId: string,
  userId: string,
  updatedUserData: Partial<User>,
): Promise<User> => {
  await checkClientExists(clientId, serviceTableName);

  const user = await checkUserAssociatedWithClient<User>(
    clientId,
    userId,
    serviceTableName,
  );

  if (
    updatedUserData.communicationPreferences &&
    !updatedUserData.communicationPreferences.every((pref) =>
      Object.values(CommsPreferences).includes(pref as CommsPreferences),
    )
  ) {
    throw new ValidationError('Invalid communication preference(s) provided');
  }

  const updatedUser = {
    ...user,
    ...{
      firstName: updatedUserData.firstName || user.firstName,
      surname: updatedUserData.surname || user.surname,
      email: updatedUserData.email || user.email,
      communicationPreferences:
        updatedUserData.communicationPreferences ||
        user.communicationPreferences,
      updated: getISOString(),
    },
  };

  schemaValidator(userSchema, updatedUser);

  await upsert<User>(updatedUser, serviceTableName, userId);

  return updatedUser;
};
