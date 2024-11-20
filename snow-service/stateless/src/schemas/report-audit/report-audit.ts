export const schema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  properties: {
    id: {
      type: 'string',
      format: 'uuid',
      description: 'Unique identifier for the report audit record.',
    },
    pk: {
      type: 'string',
      pattern:
        '^USER#([0-9a-fA-F]{6}:[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})|([0-9a-fA-F]{24})$',
      description:
        'Primary key indicating the user associated with the record.',
    },
    sk: {
      type: 'string',
      pattern:
        '^REPORT#[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}#REPORTAUDIT#[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$',
      description: 'Sort key indicating the report and audit identifiers.',
    },
    reportId: {
      type: 'string',
      format: 'uuid',
      description: 'Unique identifier for the report parent ID.',
    },
    type: {
      type: 'string',
      enum: ['REPORTAUDIT'],
      description: 'The type of the record.',
    },
    status: {
      type: 'string',
      enum: [
        'CREATED',
        'SCHEDULED',
        'PROCESSED',
        'EMAILED',
        'AMENDED',
        'DELETED',
      ],
      description: 'The current status of the report audit.',
    },
    created: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 Date/Time when the record was created.',
    },
    updated: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 Date/Time when the record was last updated.',
    },
  },
  required: ['id', 'pk', 'sk', 'type', 'status', 'created', 'updated'],
  additionalProperties: false,
};
