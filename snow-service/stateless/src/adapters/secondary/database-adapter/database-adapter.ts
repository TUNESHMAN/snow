import {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
} from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';
import { logger } from '@shared';

import { ResourceNotFoundError } from '@errors/resource-not-found';

interface KeySchema {
  pk: string;
  sk?: string;
}

const dynamoDb = new DynamoDBClient({});

// Example usage:
// const user: User = await getById<User>({ pk: userId, sk: optionalSortKey }, "users");
export async function getById<T>(
  keys: KeySchema,
  tableName: string,
): Promise<T> {
  const keyParams: { [key: string]: any } = {
    pk: { S: keys.pk },
  };

  if (keys.sk) {
    keyParams['sk'] = { S: keys.sk };
  }

  const params = {
    TableName: tableName,
    Key: keyParams,
  };

  try {
    const data = await dynamoDb.send(new GetItemCommand(params));

    if (!data.Item) {
      throw new ResourceNotFoundError(
        `item with keys pk: ${keys.pk}, sk: ${keys.sk} not found`,
      );
    }

    const item = unmarshall(data.Item) as T;

    logger.debug(
      `item with pk: ${keys.pk}, sk: ${keys.sk} retrieved successfully`,
    );

    return item;
  } catch (error) {
    logger.error(`error retrieving item: ${error}`);
    throw error;
  }
}

// Example usage:
// const upsertedUser: User = await upsert<User>(newUser, "users", "user123");
export async function upsert<T>(
  newItem: T,
  tableName: string,
  id: string,
): Promise<T> {
  const params = {
    TableName: tableName,
    Item: marshall(newItem),
  };

  try {
    await dynamoDb.send(new PutItemCommand(params));

    logger.debug(`item created with ID ${id} into ${tableName}`);

    return newItem;
  } catch (error) {
    logger.error(`error creating item: ${error}`);
    throw error;
  }
}
