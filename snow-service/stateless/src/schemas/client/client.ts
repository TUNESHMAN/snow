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
  },
  required: ['id', 'pk', 'sk', 'created', 'updated', 'type'],
  additionalProperties: false,
  minProperties: 6,
  maxProperties: 6,
};
