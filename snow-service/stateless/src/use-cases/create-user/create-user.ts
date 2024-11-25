import { upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Entity } from '@dto/entity';
import { User } from '@dto/user';
import { ValidationError } from '@errors/validation-error';
import { schema as userSchema } from '@schemas/user';
import { getISOString } from '@shared/date-utils';
import { schemaValidator } from '@shared/schema-validator';
import { v4 as uuid } from 'uuid';

const serviceTableName = config.get('serviceTableName');

export const createUser = async (user: User, clientId: string) => {
  const userId = uuid();
  const createdDate = getISOString();

  if (!user.communicationPreferences.length) {
    throw new ValidationError(
      `there must be at least 1 communication preference provided`,
    );
  }

  // TODO - we need to validate the communication preferences

  const newUser: User = {
    id: userId,
    pk: `CLIENT#${clientId}`,
    sk: `USER#${userId}`,
    type: Entity.User,
    created: createdDate,
    updated: createdDate,
    jiraUserId: user.jiraUserId,
    clientId: clientId,
    communicationPreferences: user.communicationPreferences,
    email: user.email,
    firstName: user.firstName,
    surname: user.surname,
  };

  schemaValidator(userSchema, newUser);

  await upsert<User>(newUser, serviceTableName, newUser.id);

  return newUser;
};
