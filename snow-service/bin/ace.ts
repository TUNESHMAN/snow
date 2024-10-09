#!/usr/bin/env node

import 'source-map-support/register';

import * as cdk from 'aws-cdk-lib';

import { AceStatefulStack } from '../stateful/stateful';
import { AceStatelessStack } from '../stateless/stateless';

const app = new cdk.App();
const statefulStack = new AceStatefulStack(
  app,
  'AceStatefulStack',
  {
    tableName: 'orders-domain-table',
  }
);
new AceStatelessStack(app, 'AceStatelessStack', {
  table: statefulStack.table,
  installationTable: statefulStack.installationTable,
  forgeTable: statefulStack.forgeTable,
});
