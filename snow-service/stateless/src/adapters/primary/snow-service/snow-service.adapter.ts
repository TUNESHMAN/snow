require('source-map-support/register');
const serverlessExpress = require('@codegenie/serverless-express');
import {
  APIGatewayEvent,
  APIGatewayProxyHandler,
  APIGatewayProxyResult,
  Callback,
  Context,
} from 'aws-lambda';
import app from './snow-app';

let serverlessExpressInstance: (
  event: APIGatewayEvent,
  context: Context,
  callback: Callback<APIGatewayProxyResult>,
) => APIGatewayProxyHandler;

function setup(
  event: APIGatewayEvent,
  context: Context,
  callback: Callback<APIGatewayProxyResult>,
): APIGatewayProxyHandler {
  serverlessExpressInstance = serverlessExpress({ app });
  return serverlessExpressInstance(event, context, callback);
}

function handler(
  event: APIGatewayEvent,
  context: Context,
  callback: Callback<APIGatewayProxyResult>,
): APIGatewayProxyHandler {
  if (serverlessExpressInstance)
    return serverlessExpressInstance(event, context, callback);

  return setup(event, context, callback);
}

exports.handler = handler;
