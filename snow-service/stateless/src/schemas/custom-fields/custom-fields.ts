export const schema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'CustomField',
  type: 'object',
  properties: {
    id: {
      type: 'string',
      pattern:
        '^customfield_[0-9a-fA-F]{5}$',
      description: 'Unique identifier for the custom field in UUID format.',
    },
    pk: {
      type: 'string',
      pattern:
        '^CLIENT#[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'Primary key in the format `CLIENT#<UUID>`',
    },
    sk: {
      type: 'string',
      pattern:
        '^CUSTOMFIELD#customfield_[0-9a-fA-F]{5}$',
      description:
        'Sort key in the format CUSTOMFIELDE#<customFieldId>, where customFieldId is in the format customfield_11111.',
    },
    name: {
      type: 'string',
      description: 'Name of the custom field',
    },
    clientId: {
      type: 'string',
      pattern:
        '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'The Client ID in UUID format',
    },
    created: {
      type: 'string',
      format: 'date-time',
      description: 'Creation timestamp in ISO 8601 format.',
    },
    updated: {
      type: 'string',
      format: 'date-time',
      description: 'Last updated timestamp in ISO 8601 format.',
    },
    type: {
      type: 'string',
      description: 'Entity type associated with the custom field.',
    },
    values: {
      type: 'array',
      items: {
        type: 'string',
      },
      description:
        'Array of strings representing the options associated with the custom field.',
    },
  },
  required: [
    'id',
    'pk',
    'sk',
    'name',
    'clientId',
    'created',
    'updated',
    'type',
    'values',
  ],
  additionalProperties: false,
  minProperties: 9,
  maxProperties: 9,
};
