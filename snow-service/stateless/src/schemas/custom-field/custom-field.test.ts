import { CustomField } from '@dto/custom-field';
import { Entity } from '@dto/entity';
import { schemaValidator } from '@shared';
import { schema } from './custom-field';

let customField: CustomField = {
  id: 10046,
  description: 'Risk status of the project using Red, Amber, Green',
  pk: 'CLIENT#123e4567-e89b-12d3-a456-426614174000',
  sk: 'CUSTOMFIELD#RAG',
  name: 'RAG',
  clientId: '123e4567-e89b-12d3-a456-426614174000',
  created: '2023-10-01T10:00:00Z',
  updated: '2023-10-20T12:30:00Z',
  type: Entity.CustomField,
  fieldType: 'com.atlassian.jira.plugin.system.customfieldtypes:select',
  values: ['Red', 'AMber', 'Green'],
};

describe('custom-field-schema', () => {
  it('should validate correctly with a correct object', () => {
    expect(() => schemaValidator(schema, customField)).not.toThrow();
  });

  it('should throw an error if we have over posted properties', () => {
    // arrange
    const badBody = {
      ...customField,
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
      ...customField,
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
      ...customField,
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
      ...customField,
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
      ...customField,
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
      ...customField,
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
      ...customField,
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
      ...customField,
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
      ...customField,
      name: 1,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the value strings are not in the correct format', () => {
    // arrange
    const badBody = {
      ...customField,
      values: [1, 2],
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });
});
