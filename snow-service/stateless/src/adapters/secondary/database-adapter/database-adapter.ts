import { DynamoDBClient, GetItemCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';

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
        `Item with keys pk: ${keys.pk}, sk: ${keys.sk} not found`,
      );
    }

    const item = unmarshall(data.Item) as T;

    console.log(
      `Item with pk: ${keys.pk}, sk: ${keys.sk} retrieved successfully`,
    );

    return item;
  } catch (error) {
    console.error('Error retrieving item:', error);
    throw error;
  }
}
