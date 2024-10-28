import { DynamoDBClient, GetItemCommand } from '@aws-sdk/client-dynamodb';

import { unmarshall } from '@aws-sdk/util-dynamodb';
import { delay } from '@packages/aws-async-test-library';

interface KeySchema {
  pk: string;
  sk?: string;
}

export async function getItem(
  keys: KeySchema,
  tableName: string,
  maxIterations: number = 10,
  delayInSeconds: number = 2,
): Promise<Record<string, any>> {
  const client: DynamoDBClient = new DynamoDBClient({});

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

  let iteration = 1;
  while (iteration <= maxIterations) {
    try {
      const response = await client.send(new GetItemCommand(params));
      if (response.Item) {
        return unmarshall(response.Item);
      }
    } catch (error) {
      console.error('error getting item:', error);
      throw error;
    }
    await delay(delayInSeconds);

    iteration++;
  }

  throw new Error('record not found');
}
