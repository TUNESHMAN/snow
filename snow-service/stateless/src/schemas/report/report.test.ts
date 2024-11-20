import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { schemaValidator } from '@shared';
import { schema } from './report';

let report: Report = {
  id: 'b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb',
  pk: 'USER#5b4c106c2f37f143ba730651',
  userId: '5b4c106c2f37f143ba730651',
  clientId: 'd8b3269c-ce8e-56b2-8860-1a093aa4675a',
  sk: 'REPORT#b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb',
  reminderDate: '2024-11-15T14:30:00Z',
  type: Entity.Report,
  userEmail: 'user@example.com',
  created: '2024-10-21T12:00:00Z',
  updated: '2024-10-21T12:30:00Z',
  roleTypeId: 'f8a1c7e9-3bb8-4b61-b3c9-1b46df8e5b97',
  sendEmail: true,
  content: 'this is some content for the email as a string',
  emailSubject: 'email subject',
  projectIds: ['PROJ1', 'PROJ2', 'PROJ3'],
  reminderDateCron: '0 6 * * 1',
};

describe('report-schema', () => {
  it('should validate correctly with a correct object', () => {
    expect(() => schemaValidator(schema, report)).not.toThrow();
  });

  it('should validate correctly with a correct object without optional params', () => {
    const reportWithoutOptional = {
      id: 'b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb',
      pk: 'USER#5b4c106c2f37f143ba730651',
      userId: '5b4c106c2f37f143ba730651',
      clientId: 'd8b3269c-ce8e-56b2-8860-1a093aa4675a',
      sk: 'REPORT#b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb',
      reminderDate: '2024-11-15T14:30:00Z',
      type: Entity.Report,
      userEmail: 'user@example.com',
      emailSubject: 'email subject',
      created: '2024-10-21T12:00:00Z',
      updated: '2024-10-21T12:30:00Z',
      roleTypeId: 'f8a1c7e9-3bb8-4b61-b3c9-1b46df8e5b97',
      projectIds: ['PROJ1', 'PROJ2', 'PROJ3'],
    };
    expect(() => schemaValidator(schema, reportWithoutOptional)).not.toThrow();
  });

  it('should throw an error if we have over posted properties', () => {
    // arrange
    const badBody = {
      ...report,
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
      ...report,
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
      ...report,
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
      ...report,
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
      ...report,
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
      ...report,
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
      ...report,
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
      ...report,
      clientId: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the roleTypeId is not in the correct format', () => {
    // arrange
    const badBody = {
      ...report,
      roleTypeId: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the reminder date is not in the correct format', () => {
    // arrange
    const badBody = {
      ...report,
      reminderDate: '10-10-2024',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the reminder date CRON is not in the correct format', () => {
    // arrange
    const badBody = {
      ...report,
      reminderDateCron: 1,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the user email is not in the correct format', () => {
    // arrange
    const badBody = {
      ...report,
      userEmail: 'test@',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if sendEmail is not in the correct format', () => {
    // arrange
    const badBody = {
      ...report,
      sendEmail: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if projectIds is not in the correct format', () => {
    // arrange
    const badBody = {
      ...report,
      projectIds: 123,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if content is not in the correct format', () => {
    // arrange
    const badBody = {
      ...report,
      content: 123,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if subject is not in the correct format', () => {
    // arrange
    const badBody = {
      ...report,
      emailSubject: 123,
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if projectIds is not in the correct format array of uuids', () => {
    // arrange
    const badBody = {
      ...report,
      projectIds: [123],
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });
});
