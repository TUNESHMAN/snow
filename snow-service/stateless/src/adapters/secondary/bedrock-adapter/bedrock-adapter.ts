import { logger } from '@shared';
import { extractPromptResult } from '@shared/prompt-utils';
import {
  InvokeModelCommand,
  BedrockRuntimeClient,
} from '@aws-sdk/client-bedrock-runtime';
import { ActionPromptDto } from '@dto/action-prompt';
import { config } from '@config';

const modelId = config.get('bedrockModelId');
const bedrock = new BedrockRuntimeClient({
  region: 'us-east-1',
  apiVersion: '2023-09-30',
});

export const invokeBedrockApi = async (
  actionPromptDto: ActionPromptDto,
): Promise<Record<string, any>> => {
  const {
    accept,
    contentType,
    max_tokens_to_sample,
    top_p,
    top_k,
    prompt,
    stop_sequences,
    temperature,
  } = actionPromptDto;

  const body = JSON.stringify({
    prompt: `Snow:${prompt} Assistant:`,
    temperature,
    top_k,
    top_p,
    max_tokens_to_sample,
    stop_sequences,
  });
  const input = {
    body,
    contentType,
    accept,
    modelId,
  };

  const params = new InvokeModelCommand(input);

  try {
    const { body: promptResponse } = await bedrock.send(params);

    const promptResponseJson = JSON.parse(
      new TextDecoder().decode(promptResponse),
    );
    const result = promptResponseJson.completion;

    logger.info(`Full prompt response: ${result}`);

    // extract the json specifically from the response
    return extractPromptResult(result, actionPromptDto.type);
  } catch (error) {
    logger.error(`error processing data: ${error}`);
    throw error;
  }
};
