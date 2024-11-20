export const schema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  properties: {
    id: {
      type: 'string',
      pattern:
        '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'The Report ID in UUID format',
    },
    pk: {
      type: 'string',
      pattern:
        '^USER#([0-9a-fA-F]{6}:[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})|([0-9a-fA-F]{24})$',
      description:
        'Primary key in the format `USER#<userId>` where userId is a UUID v4',
    },
    sk: {
      type: 'string',
      pattern:
        '^REPORT#[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
      description:
        'Sort key in the format `REPORT#<reportId>` where reportId is a UUID v4',
    },
    reminderDate: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 Date/Time for when the report is scheduled for',
    },
    reminderDateCron: {
      type: 'string',
      description: 'Optional CRON statement for the reminder',
    },
    type: {
      type: 'string',
      enum: ['REPORT'],
      description: 'The type of entity',
    },
    content: {
      type: 'string',
      description: 'The content of the report',
    },
    emailSubject: {
      type: 'string',
      description: 'The email subject of the report',
    },
    userEmail: {
      type: 'string',
      format: 'email',
      description: 'The users email who we are sending the email to',
    },
    userId: {
      type: 'string',
      description: 'UUID v4 for the associated user ID',
    },
    clientId: {
      type: 'string',
      pattern: '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$',
      description: 'ID for the associated client ID',
    },
    created: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 Date/Time for when the report was created',
    },
    updated: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 Date/Time for when the report was last updated',
    },
    roleTypeId: {
      type: 'string',
      pattern:
        '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
      description: 'UUID v4 for the associated role type ID',
    },
    sendEmail: {
      type: 'boolean',
      description:
        'optional value whether to send the email or not for this report',
    },
    projectIds: {
      type: 'array',
      description: 'Jira Project ids that this report should access',
      items: {
        type: 'string',
        description: 'array projectIds',
      },
    },
  },
  required: [
    'id',
    'pk',
    'sk',
    'userId',
    'clientId',
    'created',
    'updated',
    'type',
    'userEmail',
    'roleTypeId',
    'reminderDate',
    'emailSubject',
    'projectIds',
  ],
  additionalProperties: false,
  minProperties: 13,
  maxProperties: 16,
};
