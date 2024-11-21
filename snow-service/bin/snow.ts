#!/usr/bin/env node

import 'source-map-support/register';

import * as cdk from 'aws-cdk-lib';

import { getEnvironmentConfig } from '../app-config';
import { SnowStatefulStack } from '../stateful/stateful';
import { SnowStatelessStack } from '../stateless/stateless';
import { Stage } from '../types';
import { getStage } from '../utils';

const stage = getStage(process.env.STAGE as Stage) as Stage;
const appConfig = getEnvironmentConfig(stage);

const app = new cdk.App();
const statefulStack = new SnowStatefulStack(app, `SnowStatefulStack-${stage}`, {
  env: appConfig.env,
  stateful: appConfig.stateful,
  shared: appConfig.shared,
});

new SnowStatelessStack(app, `SnowStatelessStack-${stage}`, {
  env: appConfig.env,
  stateless: appConfig.stateless,
  stateful: appConfig.stateful,
  shared: appConfig.shared,
  forgeTable: statefulStack.forgeTable,
  addonTable: statefulStack.addonTable,
  installationTable: statefulStack.installationTable,
  serviceTable: statefulStack.serviceTable,
  reportBucket: statefulStack.reportBucket,
});
