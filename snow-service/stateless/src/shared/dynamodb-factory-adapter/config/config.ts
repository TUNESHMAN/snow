const convict = require('convict');

export const config = convict({
  stage: {
    doc: 'The stage being deployed',
    format: String,
    default: '',
    env: 'STAGE',
  },
  agentId: {
    doc: 'The agent Id',
    format: String,
    default: '',
    env: 'AGENT_ID',
  },
  agentAliasId: {
    doc: 'The agent alias Id',
    format: String,
    default: '',
    env: 'AGENT_ALIAS_ID',
  },
  apiKey: {
    doc: 'The apikey for the endpoints',
    format: String,
    default: '2e4bea48-2fa5-4f6e-9c32-0825053c5842',
  },
  britishAirwaysSearchApi: {
    doc: 'The BA Low Price By Day API',
    format: String,
    env: 'SEARCH_API',
    default: '',
  },
  britishAirwaysLowPriceByMonthApi: {
    doc: 'The BA Low Price By Month API',
    format: String,
    env: 'SEARCH_API_LPBM',
    default: '',
  },
  britishAirwaysHotelPackageApi: {
    doc: 'The BA hotels package API',
    format: String,
    env: 'HOTELS_API',
    default: '',
  },
  applicationTable: {
    doc: 'The application table, used for stashing search results',
    env: 'APPLICATION_TABLE',
    format: String,
    default: '',
  },
  bookingsTable: {
    doc: 'The previous bookings table',
    env: 'BOOKINGS_TABLE',
    format: String,
    default: '',
  },
  userPoolId: {
    doc: 'The cognito userpool Id',
    env: 'USERPOOL_ID',
    format: String,
    default: '',
  },
  clientId: {
    doc: 'The cognito client Id',
    env: 'CLIENT_ID',
    format: String,
    default: '',
  },
  authorizerDebugMode: {
    doc: 'Boolean to indicate if the authorizer has debug logs',
    env: 'AUTHORIZER_DEBUG_MODE',
    format: String,
    default: 'false',
  },
}).validate({ allowed: 'strict' });
