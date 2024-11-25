import { Entity } from '@dto/entity';
import { User } from '@dto/user';
import { schemaValidator } from '@shared';
import { schema } from './user';

let user: User = {
  id: 'b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb',
  pk: 'CLIENT#f65e7d8c-18d2-4a69-9214-1f093ba4675a',
  sk: 'USER#b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb',
  type: Entity.User,
  email: 'test@test.com',
  firstName: 'test',
  surname: 'test',
  created: '2024-10-21T12:00:00Z',
  updated: '2024-10-21T12:30:00Z',
  jiraUserId: '4a4b107b4e45f135bc730854',
  clientId: 'd8b3269c-ce8e-56b2-8860-1a093aa4675a',
  communicationPreferences: ['Concise'],
};

describe('user-schema', () => {
  it('should validate correctly with a correct object', () => {
    expect(() => schemaValidator(schema, user)).not.toThrow();
  });

  it('should throw an error if we have over posted properties', () => {
    // arrange
    const badBody = {
      ...user,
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
      ...user,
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
      ...user,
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
      ...user,
      sk: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the created date is not in the correct format', () => {
    // arrange
    const badBody = {
      ...user,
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
      ...user,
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
      ...user,
      type: 'SOMETHING',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the clientId is not in the correct format', () => {
    // arrange
    const badBody = {
      ...user,
      clientId: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the firstName is not in the correct format', () => {
    // arrange
    const badBody = {
      ...user,
      firstName: 123,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the surname is not in the correct format', () => {
    // arrange
    const badBody = {
      ...user,
      surname: 123,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the jiraUserId is not in the correct format', () => {
    // arrange
    const badBody = {
      ...user,
      jiraUserId: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if communicationPreferences is not in the correct format', () => {
    // arrange
    const badBody = {
      ...user,
      communicationPreference: 123,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });
});
