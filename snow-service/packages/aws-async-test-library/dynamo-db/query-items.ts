import { DynamoDBClient, QueryCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import { delay } from '@packages/aws-async-test-library';

interface QueryParams {
  tableName: string;
  partitionKeyName: string;
  partitionKeyValue: string;
  sortKeyName?: string;
  sortKeyPrefix?: string;
  exactSortKeyValue?: string;
  gsiIndexName?: string;
  gsiPartitionKeyName?: string;
  gsiPartitionKeyValue?: string;
  gsiSortKeyName?: string;
  gsiSortKeyPrefix?: string;
  maxIterations?: number;
  delayInSeconds?: number;
}

export async function queryItems(
  queryParams: QueryParams,
): Promise<Record<string, any>[]> {
  const {
    tableName,
    partitionKeyName,
    partitionKeyValue,
    sortKeyName,
    sortKeyPrefix,
    exactSortKeyValue,
    gsiIndexName,
    gsiPartitionKeyName,
    gsiPartitionKeyValue,
    gsiSortKeyName,
    gsiSortKeyPrefix,
    maxIterations = 10,
    delayInSeconds = 2,
  } = queryParams;

  const client: DynamoDBClient = new DynamoDBClient({});

  const expressionAttributeValues: Record<string, { S: string }> = {};
  const expressionAttributeNames: Record<string, string> = {};
  let keyConditionExpression = '';

  expressionAttributeNames['#pk'] = gsiIndexName
    ? gsiPartitionKeyName!
    : partitionKeyName;
  expressionAttributeValues[':pkValue'] = {
    S: gsiIndexName ? gsiPartitionKeyValue! : partitionKeyValue,
  };

  keyConditionExpression = `#pk = :pkValue`;

  if (gsiIndexName && gsiSortKeyName) {
    expressionAttributeNames['#sk'] = gsiSortKeyName;
    if (gsiSortKeyPrefix) {
      keyConditionExpression += ` AND begins_with(#sk, :skPrefix)`;
      expressionAttributeValues[':skPrefix'] = { S: gsiSortKeyPrefix };
    } else if (exactSortKeyValue) {
      keyConditionExpression += ` AND #sk = :exactSortKeyValue`;
      expressionAttributeValues[':exactSortKeyValue'] = {
        S: exactSortKeyValue,
      };
    }
  } else if (sortKeyName) {
    expressionAttributeNames['#sk'] = sortKeyName;
    if (sortKeyPrefix) {
      keyConditionExpression += ` AND begins_with(#sk, :skPrefix)`;
      expressionAttributeValues[':skPrefix'] = { S: sortKeyPrefix };
    } else if (exactSortKeyValue) {
      keyConditionExpression += ` AND #sk = :exactSortKeyValue`;
      expressionAttributeValues[':exactSortKeyValue'] = {
        S: exactSortKeyValue,
      };
    }
  }

  const dynamoQueryParams = {
    TableName: tableName,
    KeyConditionExpression: keyConditionExpression,
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValues,
    ...(gsiIndexName && { IndexName: gsiIndexName }),
  };

  const queryCommand = new QueryCommand(dynamoQueryParams);

  let iteration = 1;
  await delay(delayInSeconds);

  while (iteration <= maxIterations) {
    try {
      const response = await client.send(queryCommand);
      if (response.Items && response.Items.length > 0) {
        return response.Items.map((item) => unmarshall(item));
      }
    } catch (error) {
      console.error('error querying item:', error);
      throw error;
    }

    await delay(delayInSeconds);
    iteration++;
  }

  throw new Error('records not found');
}
