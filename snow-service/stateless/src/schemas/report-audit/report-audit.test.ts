import { Entity } from '@dto/entity';
import { ReportAudit } from '@dto/report-audit';
import { schemaValidator } from '@shared';
import { schema } from './report-audit';

let reportAudit: ReportAudit = {
  id: '9abafcf7-eb60-4ba2-b153-19da123bbbc7',
  pk: 'USER#f65e7d8c-18d2-4a69-9214-1f093ba4675a',
  reportId: 'b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb',
  sk: 'REPORT#b3b4d2e4-6c8f-4a71-b605-fd2ac5023bdb#AUDIT#9abafcf7-eb60-4ba2-b153-19da123bbbc7',
  type: Entity.ReportAudit,
  status: 'SCHEDULED',
  created: '2024-10-21T12:00:00Z',
  updated: '2024-10-21T12:30:00Z',
};

describe('report-audit-schema', () => {
  it('should validate correctly with a correct object', () => {
    expect(() => schemaValidator(schema, reportAudit)).not.toThrow();
  });

  it('should throw an error if we have over posted properties', () => {
    // arrange
    const badBody = {
      ...reportAudit,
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
      ...reportAudit,
      id: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the report id is not in the correct format', () => {
    // arrange
    const badBody = {
      ...reportAudit,
      reportId: 'test',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should throw an error if the pk is not in the correct format', () => {
    // arrange
    const badBody = {
      ...reportAudit,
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
      ...reportAudit,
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
      ...reportAudit,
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
      ...reportAudit,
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
      ...reportAudit,
      type: 'SOMETHING',
    };

    // act / assert
    expect(() =>
      schemaValidator(schema, badBody),
    ).toThrowErrorMatchingSnapshot();
  });
});
