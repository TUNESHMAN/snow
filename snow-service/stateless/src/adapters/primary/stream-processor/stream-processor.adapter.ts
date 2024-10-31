import { MetricUnit, Metrics } from '@aws-lambda-powertools/metrics';
import { DynamoDBRecord, DynamoDBStreamEvent } from 'aws-lambda';

import { injectLambdaContext } from '@aws-lambda-powertools/logger/middleware';
import { logMetrics } from '@aws-lambda-powertools/metrics/middleware';
import { Tracer } from '@aws-lambda-powertools/tracer';
import { captureLambdaHandler } from '@aws-lambda-powertools/tracer/middleware';
import { AttributeValue } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import middy from '@middy/core';
import { logger } from '@shared/index';
import { processStreamUseCase } from '@use-cases/process-stream';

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
    dynamoDBRecord?.NewImage?.sk.S?.includes(Entity.Report) &&
    !dynamoDBRecord?.NewImage?.sk.S?.includes(Entity.ReportAudit) &&
    record.eventName === 'INSERT'
  ) {
    const report = unmarshall(
      dynamoDBRecord?.NewImage as StreamRecord,
    ) as Report;

    logger.info('DynamoDB Record:', report);

    await processStreamUseCase(report);

    metrics.addMetric('CreateScheduledReportSuccess', MetricUnit.Count, 1);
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

    metrics.addMetric('CreateScheduledReportError', MetricUnit.Count, 1);

    throw error;
  }
};

export const handler = middy(processStreamAdapter)
  .use(injectLambdaContext(logger))
  .use(captureLambdaHandler(tracer))
  .use(logMetrics(metrics));
