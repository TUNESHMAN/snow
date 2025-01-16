import { MetricUnit, Metrics } from '@aws-lambda-powertools/metrics';
import { SQSEvent, SQSRecord } from 'aws-lambda';

import { injectLambdaContext } from '@aws-lambda-powertools/logger/middleware';
import { logMetrics } from '@aws-lambda-powertools/metrics/middleware';
import { Tracer } from '@aws-lambda-powertools/tracer';
import { captureLambdaHandler } from '@aws-lambda-powertools/tracer/middleware';
import middy from '@middy/core';
import sqsBatch from '@middy/sqs-partial-batch-failure';
import { logger } from '@shared';
import { queueProcessorUseCase } from '@use-cases/queue-processor';

const tracer = new Tracer();
const metrics = new Metrics();

export const queueProcessorAdapter = async ({
  Records,
}: SQSEvent): Promise<PromiseSettledResult<SQSRecord>[]> => {
  try {
    const recordPromises = Records.map((record: SQSRecord) =>
      queueProcessorUseCase(record),
    );

    const results = await Promise.allSettled(recordPromises);

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        metrics.addMetric('QueueProcessorSuccess', MetricUnit.Count, 1);
      } else if (result.status === 'rejected') {
        logger.error(`QueueProcessor failed: ${result.reason}`);
        metrics.addMetric('QueueProcessorError', MetricUnit.Count, 1);
      }
    });
    return results;
  } catch (error) {
    let errorMessage = 'Unknown error';
    if (error instanceof Error) errorMessage = error.message;
    logger.error(errorMessage);

    metrics.addMetric('QueueProcessorError', MetricUnit.Count, 1);

    throw error;
  }
};

export const handler = middy()
  .use(sqsBatch())
  .handler(queueProcessorAdapter)
  .use(injectLambdaContext(logger))
  .use(captureLambdaHandler(tracer))
  .use(logMetrics(metrics));
