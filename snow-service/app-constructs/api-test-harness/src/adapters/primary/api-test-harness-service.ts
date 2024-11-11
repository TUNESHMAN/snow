import fastify, { FastifyReply, FastifyRequest } from 'fastify';

import { logger } from '@shared';
import { getAndDeleteLastRecord } from '../secondary/database-adapter';

export const app = fastify({ logger: true });

// we respond with any method, resource, or path
app.all('/*', async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const apiKey = request.headers['x-api-key'] as string;

    if (!apiKey) {
      return reply.status(401).send('API key is missing');
    }

    if (apiKey !== process.env.X_API_KEY) {
      return reply.status(403).send('Not authorised');
    }

    const record = await getAndDeleteLastRecord();

    logger.debug(
      `response: ${JSON.stringify(record.response)}, statusCode: ${
        record.statusCode
      }`,
    );

    return reply.status(record.statusCode).send(record.response);
  } catch (error) {
    reply.status(500).send('An error has occured');
  }
});
