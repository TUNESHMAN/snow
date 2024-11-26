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

const processStreamRecord = async (record: DynamoDBRecord): Promise<void> => {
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

  switch (eventName) {
    case 'INSERT':
      await processStreamUseCase(report, Action.Create);
      metrics.addMetric('CreateScheduledReportSuccess', MetricUnit.Count, 1);
      break;
    case 'MODIFY':
      await processStreamUseCase(report, Action.Update);
      metrics.addMetric('UpdateScheduledReportSuccess', MetricUnit.Count, 1);
      break;
    case 'REMOVE':
      await processStreamUseCase(report, Action.Delete);
      metrics.addMetric('DeleteScheduledReportSuccess', MetricUnit.Count, 1);
      break;
    default:
      logger.warn(`Unhandled eventName: ${eventName}`);
  }
};

export const processStreamAdapter = async (
  event: DynamoDBStreamEvent,
): Promise<void> => {
  try {
    await Promise.all(event.Records.map(processStreamRecord));
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    logger.error(errorMessage);
    metrics.addMetric('ProcessStreamError', MetricUnit.Count, 1);
    throw error;
  }
};

export const handler = middy(processStreamAdapter)
  .use(injectLambdaContext(logger))
  .use(captureLambdaHandler(tracer))
  .use(logMetrics(metrics));
