export const schema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'CustomField',
  type: 'object',
  properties: {
    id: {
      type: 'integer',
      description: 'Unique identifier for the custom field.',
    },
    pk: {
      type: 'string',
      pattern:
        '^CLIENT#[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'Primary key in the format `CLIENT#<UUID>`',
    },
    sk: {
      type: 'string',
      pattern: '^CUSTOMFIELD#.*$',
      description: 'Sort key in the format CUSTOMFIELDE#<customFieldName>',
    },
    name: {
      type: 'string',
      description: 'Name of the custom field',
    },
    fieldType: {
      type: 'string',
      description: 'Jira field type of the custom field',
    },
    description: {
      type: 'string',
      description: 'Description of the custom field',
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
    'description',
    'clientId',
    'created',
    'updated',
    'type',
    'fieldType',
  ],
  additionalProperties: false,
  minProperties: 10,
  maxProperties: 11,
};
