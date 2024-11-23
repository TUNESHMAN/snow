import { logger } from '@shared/logger';
import { Response } from 'express';

export function serviceErrorHandler(error: any, res: Response) {
  let errorMessage = 'Unknown error';
  let statusCode = 500;

  if (error instanceof Error) errorMessage = error.message;
  logger.error(error.message);

  if (error instanceof Error) {
    switch (error.name) {
      case 'ValidationError':
        errorMessage = error.message;
        statusCode = 400;
        break;
      case 'ResourceNotFound':
        errorMessage = error.message;
        statusCode = 404;
        break;
      case 'ForbiddenError':
        errorMessage = error.message;
        statusCode = 403;
        break;
      default:
        errorMessage = 'An error has occurred';
        statusCode = 500;
        break;
    }
  } else {
    errorMessage = 'An error has occurred';
    statusCode = 500;
  }

  logger.error(`$status code: ${statusCode}, error: ${errorMessage}`);

  return res.status(statusCode).send(errorMessage);
}
