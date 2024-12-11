import { Client } from '@dto/client';
import { Entity } from '@dto/entity';
import { schemaValidator } from '@shared';
import { schema } from './client';

let client: Client = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  pk: 'CLIENT#550e8400-e29b-41d4-a716-446655440000',
  sk: '#CLIENT',
  oauthClientId: 'dgasdfgds637372839dshaa333',
  sharedSecret: 'sfdasdjre46sjafdjaa993n',
  baseUrl: 'https://test.com',
  created: '2024-10-21T10:00:00Z',
  updated: '2024-10-21T12:00:00Z',
  type: Entity.Client,
  key: 'TESTPROJECT',
  activated: true,
  softwareKey: 'd8ee668b-220f-4207-96bb-e5baaa6319ef',
};

describe('client-schema', () => {
  it('should validate correctly with a correct object', () => {
    expect(() => schemaValidator(schema, client)).not.toThrow();
  });

  it('should throw an error if we have over posted properties', () => {
    // arrange
    const badBody = {
      ...client,
      extraProp: 'extra-prop',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the id is not in the correct format', () => {
    // arrange
    const badBody = {
      ...client,
      id: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the pk is not in the correct format', () => {
    // arrange
    const badBody = {
      ...client,
      pk: '550e8400-e29b-41d4-a716-446655440000',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the sk is not in the correct format', () => {
    // arrange
    const badBody = {
      ...client,
      sk: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the baseUrl is not in the correct format', () => {
    // arrange
    const badBody = {
      ...client,
      baseUrl: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the created date is not in the correct format', () => {
    // arrange
    const badBody = {
      ...client,
      created: '10-10-2024',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the updated date is not in the correct format', () => {
    // arrange
    const badBody = {
      ...client,
      updated: '10-10-2024',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the type is not in the correct format', () => {
    // arrange
    const badBody = {
      ...client,
      type: 'SOMETHING',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the softwareKey is not in the correct format', () => {
    // arrange
    const badBody = {
      ...client,
      softwareKey: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the activated property is not in the correct format', () => {
    // arrange
    const badBody = {
      ...client,
      activated: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });
});
