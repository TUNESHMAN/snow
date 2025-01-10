import { injectLambdaContext } from '@aws-lambda-powertools/logger/middleware';
import { MetricUnit, Metrics } from '@aws-lambda-powertools/metrics';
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
import { DynamoDBRecord, DynamoDBStreamEvent } from 'aws-lambda';

const tracer = new Tracer();
const metrics = new Metrics();
type StreamRecord = Record<string, AttributeValue>;

enum Action {
  Create = 'create',
  Update = 'update',
  Delete = 'delete',
}

const processStreamRecord = async (
  record: DynamoDBRecord,
): Promise<Report | void> => {
  const { dynamodb, eventName } = record;

  if (!dynamodb || !dynamodb.Keys || !eventName) return;

  const { NewImage, OldImage } = dynamodb;
  const sk = NewImage?.sk?.S || OldImage?.sk?.S;

  if (
    !sk ||
    !sk.includes(Entity.Report) ||
    sk.includes(Entity.ReportAudit) ||
    sk.includes(Entity.Recipient)
  )
    return;

  const streamRecord = (NewImage || OldImage) as StreamRecord;
  const report = unmarshall(streamRecord) as Report;

  try {
    switch (eventName) {
      case 'INSERT':
        return await processStreamUseCase(report, Action.Create);
      case 'MODIFY':
        return await processStreamUseCase(report, Action.Update);
      case 'REMOVE':
        return await processStreamUseCase(report, Action.Delete);
      default:
        logger.warn(`Unhandled eventName: ${eventName}`);
    }
  } catch (error) {
    throw error;
  }
};

export const processStreamAdapter = async (
  event: DynamoDBStreamEvent,
): Promise<void> => {
  try {
    const results = await Promise.allSettled(
      event.Records.map(processStreamRecord),
    );
    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        metrics.addMetric('ProcessStreamSuccess', MetricUnit.Count, 1);
      } else if (result.status === 'rejected') {
        logger.error(`QueueProcessor failed: ${result.reason}`);
        metrics.addMetric('ProcessStreamError', MetricUnit.Count, 1);
      }
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    logger.error(errorMessage);
    metrics.addMetric('ProcessStreamError', MetricUnit.Count, 1); // < No metric called ProcessStreamError I
    throw error;
  }
};

export const handler = middy(processStreamAdapter)
  .use(injectLambdaContext(logger))
  .use(captureLambdaHandler(tracer))
  .use(logMetrics(metrics));
