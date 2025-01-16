import { injectLambdaContext } from '@aws-lambda-powertools/logger/middleware';
import { MetricUnit, Metrics } from '@aws-lambda-powertools/metrics';
import { logMetrics } from '@aws-lambda-powertools/metrics/middleware';
import { Tracer } from '@aws-lambda-powertools/tracer';
import { captureLambdaHandler } from '@aws-lambda-powertools/tracer/middleware';
import { AttributeValue } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import { AddonSettings } from '@dto/addon-settings';
import middy from '@middy/core';
import { logger } from '@shared/index';
import { processAddonStreamUseCase } from '@use-cases/process-addon-stream';
import { DynamoDBRecord, DynamoDBStreamEvent } from 'aws-lambda';

const tracer = new Tracer();
const metrics = new Metrics();
type StreamRecord = Record<string, AttributeValue>;

const processStreamRecord = async (record: DynamoDBRecord): Promise<void> => {
  const { dynamodb, eventName } = record;

  if (!dynamodb || !dynamodb.Keys || !dynamodb.NewImage || !eventName) {
    return;
  }

  const dynamoDBRecord = record.dynamodb;

  if (
    dynamoDBRecord?.NewImage?.key.S === 'clientInfo' &&
    record.eventName === 'INSERT'
  ) {
    const addon = unmarshall(
      dynamoDBRecord?.NewImage as StreamRecord,
    ) as AddonSettings;

    logger.debug('DynamoDB Record:', addon);
    await processAddonStreamUseCase(addon);

    metrics.addMetric('CreateClientSuccess', MetricUnit.Count, 1);
  }
};

export const processStreamAdapter = async (
  event: DynamoDBStreamEvent,
): Promise<void> => {
  try {
    const records: DynamoDBRecord[] = event.Records;

    const processPromises: Promise<void>[] = records.map(
      (record: DynamoDBRecord) => processStreamRecord(record),
    );
    await Promise.all(processPromises);
  } catch (error) {
    let errorMessage = 'Unknown error';
    if (error instanceof Error) errorMessage = error.message;
    logger.error(errorMessage);

    metrics.addMetric('CreateClientError', MetricUnit.Count, 1);

    throw error;
  }
};

export const handler = middy(processStreamAdapter)
  .use(injectLambdaContext(logger))
  .use(captureLambdaHandler(tracer))
  .use(logMetrics(metrics));
