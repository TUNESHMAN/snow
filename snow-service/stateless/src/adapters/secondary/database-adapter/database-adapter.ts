import {
  DeleteItemCommand,
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  QueryCommand,
  QueryCommandInput,
  QueryCommandOutput,
} from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';
import { logger } from '@shared';

import { ResourceNotFoundError } from '@errors/resource-not-found';

interface KeySchema {
  pk: string;
  sk?: string;
}

const dynamoDb = new DynamoDBClient({});

export async function checkClientExists<Client>(
  clientId: string,
  serviceTableName: string,
): Promise<Client> {
  try {
    return await getById<Client>(
      { pk: `CLIENT#${clientId}`, sk: '#CLIENT' }, // TODO - bug: needs to changed in a different PR to 'CLIENT#'
      serviceTableName,
    );
  } catch (error) {
    throw new ResourceNotFoundError(`Client not found with id ${clientId}`);
  }
}

export async function checkUserAssociatedWithClient<User>(
  clientId: string,
  userId: string,
  serviceTableName: string,
): Promise<User> {
  try {
    return await getById<User>(
      { pk: `CLIENT#${clientId}`, sk: `USER#${userId}` },
      serviceTableName,
    );
  } catch (error) {
    throw new ResourceNotFoundError(
      `User ${userId} not associated with id ${clientId}`,
    );
  }
}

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
    Item: marshall(newItem, {
      removeUndefinedValues: true,
    }),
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

// Example usage:
// const { items, lastEvaluatedKey: newLastEvaluatedKey } = await list<User>(
//     tableName,
//     pageSize,
//     { pk: "user123", sk: "2023-10-17" }
// );
export async function list<T>(
  tableName: string,
  pageSize: number,
  key: { pk: string; sk?: string },
  lastEvaluatedKey?: KeySchema,
): Promise<{ items: T[]; lastEvaluatedKey?: KeySchema }> {
  const exclusiveStartKey: Record<string, any> | undefined = lastEvaluatedKey
    ? marshall({
        pk: lastEvaluatedKey.pk,
        ...(lastEvaluatedKey.sk && { sk: lastEvaluatedKey.sk }),
      })
    : undefined;
  const keyConditionExpression = key.sk ? 'pk = :pk and sk = :sk' : 'pk = :pk';
  const expressionAttributeValues = marshall({
    ':pk': key.pk,
    ...(key.sk && { ':sk': key.sk }),
  });
  const params = {
    TableName: tableName,
    Limit: pageSize,
    ExclusiveStartKey: exclusiveStartKey,
    KeyConditionExpression: keyConditionExpression,
    ExpressionAttributeValues: expressionAttributeValues,
  };
  try {
    const data: QueryCommandOutput = await dynamoDb.send(
      new QueryCommand(params),
    );
    const items: T[] = data.Items
      ? data.Items.map((item) => unmarshall(item) as T)
      : [];
    const newLastEvaluatedKey = data.LastEvaluatedKey
      ? (unmarshall(data.LastEvaluatedKey) as KeySchema)
      : undefined;

    return { items, lastEvaluatedKey: newLastEvaluatedKey };
  } catch (error) {
    console.error('error listing items:', error);
    throw error;
  }
}

export async function query<T>(
  tableName: string,
  keyConditionExpression: string,
  expressionAttributeValues: Record<string, any>,
  expressionAttributeNames?: Record<string, string>,
  indexName?: string,
  limit?: number,
  filterExpression?: string,
  filterAttributeValues?: Record<string, any>,
  consistentRead?: boolean,
  lastEvaluatedKey?: Record<string, any>,
  scanIndexForward: boolean = true,
): Promise<{ items: T[]; lastEvaluatedKey?: Record<string, any> }> {
  const params: QueryCommandInput = {
    TableName: tableName,
    KeyConditionExpression: keyConditionExpression,
    ExpressionAttributeValues: marshall(expressionAttributeValues, {
      removeUndefinedValues: true,
    }),
    IndexName: indexName,
    Limit: limit,
    ConsistentRead: consistentRead ? consistentRead : false,
    ExclusiveStartKey: lastEvaluatedKey,
    ScanIndexForward: scanIndexForward,
  };

  if (expressionAttributeNames) {
    params.ExpressionAttributeNames = expressionAttributeNames;
  }

  if (filterExpression) {
    params.FilterExpression = filterExpression;
    if (filterAttributeValues) {
      params.ExpressionAttributeValues = {
        ...params.ExpressionAttributeValues,
        ...marshall(filterAttributeValues, { removeUndefinedValues: true }),
      };
    }
  }

  try {
    const data: QueryCommandOutput = await dynamoDb.send(
      new QueryCommand(params),
    );
    const items: T[] = data.Items
      ? data.Items.map((item) => unmarshall(item) as T)
      : [];
    return { items, lastEvaluatedKey: data.LastEvaluatedKey };
  } catch (error) {
    logger.error(`error querying dynamoDB: ${error}`);
    throw error;
  }
}

export async function deleteItem(
  tableName: string,
  keys: { pk: string; sk?: string },
): Promise<void> {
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
    await dynamoDb.send(new DeleteItemCommand(params));

    logger.debug(
      `Item with keys pk: ${keys.pk}, sk: ${keys.sk} deleted successfully`,
    );
  } catch (error) {
    logger.error(
      `Error deleting item with keys pk: ${keys.pk}, sk: ${keys.sk}: ${error}`,
    );
    throw error;
  }
}
