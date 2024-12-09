export const schema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  properties: {
    id: {
      type: 'string',
      pattern:
        '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'The Client ID in UUID format',
    },
    pk: {
      type: 'string',
      pattern:
        '^CLIENT#[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'Primary key in the format `CLIENT#<UUID>`',
    },
    sk: {
      type: 'string',
      enum: ['#CLIENT'],
      description: 'Sort key with a fixed value `#CLIENT`',
    },
    oauthClientId: {
      type: 'string',
      description: 'The Client OAuth ID',
    },
    sharedSecret: {
      type: 'string',
      description: 'The Client shared secret',
    },
    key: {
      type: 'string',
      description: 'The Client key',
    },
    baseUrl: {
      type: 'string',
      pattern:
        '^https?://[a-z0-9]+(?:[-.][a-z0-9]+)*(?::[0-9]{1,5})?(?:/[^/\r\n]+)*.[a-z]{2,5}(?:[?#]S*)?$',
      description: 'The base URL of the client JIRA instance',
    },
    type: {
      type: 'string',
      enum: ['CLIENT'],
      description: 'The type of entity',
    },
    created: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 Date/Time for when the client was created',
    },
    updated: {
      type: 'string',
      format: 'date-time',
      description: 'ISO 8601 Date/Time for when the client was last updated',
    },
    softwareKey: {
      type: 'string',
      pattern:
        '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'The Software Key in UUID format',
    },
    activated: {
      type: 'boolean',
      description:
        'Whether or not the software has been activated using the key',
    },
  },
  required: [
    'id',
    'pk',
    'sk',
    'oauthClientId',
    'sharedSecret',
    'baseUrl',
    'created',
    'updated',
    'type',
    'activated',
    'softwareKey',
  ],
  additionalProperties: false,
  minProperties: 12,
  maxProperties: 12,
};
