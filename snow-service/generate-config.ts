import fs from 'fs';
import path from 'path';
import { generateApiSubDomain } from './utils';

const atlassianConnectConfig = {
  key: `SNOW-${process.env.STAGE}`,
  name: `SNOW-${process.env.STAGE}`,
  description: `SNOW ${process.env.STAGE}`,
  baseUrl: `https://${generateApiSubDomain(process.env.STAGE as string)}`,
  authentication: {
    type: 'jwt',
  },
  lifecycle: {
    installed: '/installed',
    uninstalled: '/uninstalled',
  },
  scopes: ['ADMIN', 'ACT_AS_USER', 'READ', 'WRITE'],
  apiMigrations: {
    'signed-install': true,
  },
  modules: {
    generalPages: [
      {
        key: 'reports-page-jira',
        location: 'system.top.navigation.bar',
        name: {
          value: 'Snow Reports',
        },
        url: '/reports',
        conditions: [
          {
            condition: 'user_is_logged_in',
          },
        ],
      },
      {
        key: 'recipients-page-jira',
        location: 'none',
        name: {
          value: 'Recipients',
        },
        url: '/recipients',
        conditions: [
          {
            condition: 'user_is_logged_in',
          },
        ],
      },
      {
        key: 'roles-page-jira',
        location: 'none',
        name: {
          value: 'Roles',
        },
        url: '/roles',
        conditions: [
          {
            condition: 'user_is_logged_in',
          },
        ],
      },
    ],
  },
};

const aceConfig = {
  development: {
    port: 3000,
    errorTemplate: true,
    store: {
      adapter: 'dynamodb',
      region: 'eu-west-2',
      connectionTimeout: 2500, // milliseconds
      timeout: 2500, // milliseconds
      maxRetries: 4,
    },
  },
  production: {
    port: '$PORT',
    errorTemplate: true,
    localBaseUrl: `https://${generateApiSubDomain(process.env.STAGE as string)}`,
    store: {
      adapter: 'dynamodb',
      region: 'eu-west-2',
      connectionTimeout: 2500, // milliseconds
      timeout: 2500, // milliseconds
      maxRetries: 4,
    },
    whitelist: [
      '*.jira-dev.com',
      '*.atlassian.net',
      '*.atlassian.com',
      '*.jira.com',
    ],
  },
  product: 'jira',
};

const atlassianConnectConfigfilePath = path.join(
  __dirname,
  'atlassian-connect.json',
);
const aceConfigfilePath = path.join(__dirname, 'config.json');

fs.writeFileSync(
  atlassianConnectConfigfilePath,
  JSON.stringify(atlassianConnectConfig, null, 2),
  'utf-8',
);

fs.writeFileSync(
  aceConfigfilePath,
  JSON.stringify(aceConfig, null, 2),
  'utf-8',
);

console.log(
  `Atlassian connect configuration file generated at ${atlassianConnectConfigfilePath}`,
);
console.log(`Ace configuration file generated at ${aceConfigfilePath}`);
