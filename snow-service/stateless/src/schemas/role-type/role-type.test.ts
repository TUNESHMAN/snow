import { Entity } from '@dto/entity';
import { ContentTag, RoleType } from '@dto/role-type';
import { schemaValidator } from '@shared';
import { schema } from './role-type';

let roleType: RoleType = {
  id: 'b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb',
  pk: 'CLIENT#f65e7d8c-18d2-4a69-9214-1f093ba4675a',
  sk: 'ROLE#b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb',
  name: 'CTO',
  clientId: 'f65e7d8c-18d2-4a69-9214-1f093ba4675a',
  created: '2023-10-01T10:00:00Z',
  updated: '2023-10-20T12:30:00Z',
  type: Entity.Role,
  content: [ContentTag.Status, ContentTag.Risks],
  emailTitle: 'CTO Report',
};

describe('role-type-schema', () => {
  it('should validate correctly with a correct object', () => {
    expect(() => schemaValidator(schema, roleType)).not.toThrow();
  });

  it('should throw an error if we have over posted properties', () => {
    // arrange
    const badBody = {
      ...roleType,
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
      ...roleType,
      id: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the client id is not in the correct format', () => {
    // arrange
    const badBody = {
      ...roleType,
      clientId: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the pk is not in the correct format', () => {
    // arrange
    const badBody = {
      ...roleType,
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
      ...roleType,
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
      ...roleType,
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
      ...roleType,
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
      ...roleType,
      type: 1,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the name is not in the correct format', () => {
    // arrange
    const badBody = {
      ...roleType,
      name: 1,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the email title is not in the correct format', () => {
    // arrange
    const badBody = {
      ...roleType,
      emailTitle: 1,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the content strings are not in the correct format', () => {
    // arrange
    const badBody = {
      ...roleType,
      content: [1, 2],
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });
});
