export const schema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'RoleType',
  type: 'object',
  properties: {
    id: {
      type: 'string',
      pattern:
        '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$',
      description: 'Unique identifier for the role in UUID format.',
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
        '^ROLE#[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
      description:
        'Sort key in the format ROLE#<roleId>, where roleId is a UUID.',
    },
    name: {
      type: 'string',
      description: 'Name of the role type',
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
      description: 'Entity type associated with the role.',
    },
    content: {
      type: 'array',
      items: {
        type: 'string',
      },
      description:
        'Array of strings representing the content associated with the role type.',
    },
    emailTitle: {
      type: 'string',
      description: 'The email title for this role.',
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
    'content',
    'emailTitle',
  ],
  additionalProperties: false,
  minProperties: 10,
  maxProperties: 10,
};
