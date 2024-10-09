import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodeLambda from 'aws-cdk-lib/aws-lambda-nodejs';
import * as path from 'path';

import { Construct } from 'constructs';

export interface AceStatelessStackProps extends cdk.StackProps {
  table: dynamodb.Table;
  forgeTable: dynamodb.Table;
  installationTable: dynamodb.Table;
}

export class AceStatelessStack extends cdk.Stack {
  constructor(
    scope: Construct,
    id: string,
    props: AceStatelessStackProps
  ) {
    super(scope, id, props);

    // constants
    const serviceName = 'AceService';
    const metricNamespace = 'AceService';

    // add our lambda config
    const lambdaConfig = {
      LOG_LEVEL: 'DEBUG',
      POWERTOOLS_LOGGER_LOG_EVENT: 'true',
      POWERTOOLS_LOGGER_SAMPLE_RATE: '1',
      POWERTOOLS_TRACE_ENABLED: 'enabled',
      POWERTOOLS_TRACER_CAPTURE_HTTPS_REQUESTS: 'true',
      POWERTOOLS_SERVICE_NAME: serviceName,
      POWERTOOLS_TRACER_CAPTURE_RESPONSE: 'true',
      POWERTOOLS_METRICS_NAMESPACE: metricNamespace,
    };

    // create the lambdalith for the ace service
    const aceServiceLambda: nodeLambda.NodejsFunction =
      new nodeLambda.NodejsFunction(this, 'AceServiceLambda', {
        functionName: 'ace-service-lambda',
        runtime: lambda.Runtime.NODEJS_20_X,
        entry: path.join(
          __dirname,
          './src/adapters/primary/ace-service/ace-service.adapter.ts'
        ),
        memorySize: 1024,
        handler: 'handler',
        description: 'ace service lambdalith',
        architecture: lambda.Architecture.ARM_64,
        tracing: lambda.Tracing.ACTIVE,
        environment: {
          ...lambdaConfig,
          TABLE_NAME: props.table.tableName,
        },
        bundling: {
          minify: true,
          commandHooks: {
            afterBundling: (inputDir: string, outputDir: string): string[] => [
              `cp ${inputDir}/atlassian-connect.json ${outputDir}`,
              `cp ${inputDir}/config.json ${outputDir}`,
              `cp -r ${inputDir}/stateless/src/public ${outputDir}`,
              `cp -r ${inputDir}/stateless/src/views ${outputDir}`,
            ],
            beforeBundling: (inputDir: string, outputDir: string): string[] => [],
            beforeInstall: (inputDir: string, outputDir: string): string[] => [],
          },
        },
      });

    // we add the function url for our internal lambdalith
    const aceServiceLambdaUrl = aceServiceLambda.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE,
      invokeMode: lambda.InvokeMode.BUFFERED,
      cors: {
        allowedOrigins: ['*'],
      },
    });

    aceServiceLambda.addPermission('ResourcePolicy', {
      principal: new iam.AnyPrincipal(),
      action: 'lambda:InvokeFunctionUrl',
      functionUrlAuthType: lambda.FunctionUrlAuthType.NONE,
    });

    // ensure the lambdalith service has access to the ace table
    // props.table.grantReadWriteData(aceServiceLambda);
    props.table.grantFullAccess(aceServiceLambda);
    props.installationTable.grantFullAccess(aceServiceLambda);
    props.forgeTable.grantFullAccess(aceServiceLambda);

    // export the function url
    new cdk.CfnOutput(this, 'AceServiceLambdaUrl', {
      value: aceServiceLambdaUrl.url,
      exportName: 'AceServiceLambdaUrl',
    });
  }
}
