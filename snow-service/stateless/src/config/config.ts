const convict = require('convict');

export const config = convict({
  addonTableName: {
    doc: 'The database table where we store addons',
    format: String,
    default: '',
    env: 'ADDON_TABLE_NAME',
  },
  forgeTableName: {
    doc: 'The database table where we store forge config',
    format: String,
    default: '',
    env: 'FORGE_TABLE_NAME',
  },
  installationTableName: {
    doc: 'The database table where we store installations information',
    format: String,
    default: '',
    env: 'INSTALLATION_TABLE_NAME',
  },
}).validate({ allowed: 'strict' });
