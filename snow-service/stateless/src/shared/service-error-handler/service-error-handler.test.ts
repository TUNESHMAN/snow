import { ForbiddenError } from '@errors/forbidden-error';
import { ResourceNotFoundError } from '@errors/resource-not-found';
import { ValidationError } from '@errors/validation-error';
import { Response } from 'express';
import { serviceErrorHandler } from './service-error-handler';

let res: Partial<Response>;

describe('service-error-handler', () => {
  beforeEach(() => {
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    };
  });

  it('should return the correct response on generic error', () => {
    // arrange
    const error = new Error('generic error');

    // act
    serviceErrorHandler(error, res as Response);

    // assert
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith('An error has occurred');
  });

  it('should return the correct response on validation error', () => {
    // arrange
    const error = new ValidationError('missing props');

    // act
    serviceErrorHandler(error, res as Response);

    // assert
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith('missing props');
  });

  it('should return the correct response on resource not found error', () => {
    // arrange
    const error = new ResourceNotFoundError('not found');

    // act
    serviceErrorHandler(error, res as Response);

    // assert
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.send).toHaveBeenCalledWith('not found');
  });

  it('should return the correct response on forbidden error', () => {
    // arrange
    const error = new ForbiddenError('not allowed');

    // act
    serviceErrorHandler(error, res as Response);

    // assert
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.send).toHaveBeenCalledWith('not allowed');
  });
});
