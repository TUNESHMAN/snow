import { logger } from '@shared';
import {
  InvokeModelCommand,
  BedrockRuntimeClient,
} from '@aws-sdk/client-bedrock-runtime';
const bedrock = new BedrockRuntimeClient({});


export const invokeBedrockApi = async (
  modelId: string,
  data: any,
): Promise<any> => {
  logger.debug(`processing data: ${JSON.stringify(data)}`);

  const params = new InvokeModelCommand({
    modelId: modelId,
    body: JSON.stringify(data),
  });

  try {
    const response = await bedrock.send(params);
    logger.debug(`data processed successfully`);

    return response;
  } catch (error) {
    logger.error(`error processing data: ${error}`);
    throw error;
  }
};
