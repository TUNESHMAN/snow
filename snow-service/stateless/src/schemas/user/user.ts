export const schema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  properties: {
    id: {
      type: 'string',
      pattern:
        '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'The user ID in UUID format',
    },
    pk: {
      type: 'string',
      pattern:
        '^CLIENT#[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description:
        'Primary key in the format `CLIENT#<clientId>` where clientId is a UUID v4',
    },
    sk: {
      type: 'string',
      pattern:
        '^USER#[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description:
        'Sort key in the format `USER#<userId>` where userId is a UUID v4',
    },
    type: {
      type: 'string',
      enum: ['USER'],
      description: 'The type of entity',
    },
    jiraUserId: {
      pattern:
        '^([0-9a-fA-F]{6}:[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})|([0-9a-fA-F]{24})$',
      type: 'string',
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
    email: {
      type: 'string',
      format: 'email',
      description: 'The users email',
    },
    firstName: {
      type: 'string',
      description: 'The users name',
    },
    surname: {
      type: 'string',
      description: 'The users name',
    },
    communicationPreferences: {
      type: 'array',
      description:
        'communication preferences this user wants to use i their reports',
      items: {
        type: 'string',
        description: 'array communication preferences',
      },
    },
  },
  required: [
    'id',
    'pk',
    'sk',
    'jiraUserId',
    'clientId',
    'created',
    'updated',
    'type',
    'email',
    'firstName',
    'surname',
    'communicationPreferences',
  ],
  additionalProperties: false,
  minProperties: 12,
  maxProperties: 12,
};
