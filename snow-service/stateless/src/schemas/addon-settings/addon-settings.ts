export const schema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  properties: {
    clientKey: {
      type: 'string',
      pattern:
        '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'The Client ID in UUID format',
    },
    createdAt: {
      type: 'integer',
      description: 'Timestamp when the client has been created`',
    },
    key: {
      type: 'string',
      pattern: '^(clientInfo|bearer:.*)',
      description: 'key with a value of clientInfo or a bearer token',
    },
    val: {
      type: 'string',
      description: 'JSON string of client settings',
    },
  },
  required: ['clientKey', 'createdAt', 'key', 'val'],
  additionalProperties: false,
  minProperties: 4,
  maxProperties: 4,
};
