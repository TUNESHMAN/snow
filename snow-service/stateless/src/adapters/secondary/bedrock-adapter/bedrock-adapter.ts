import {
  BedrockRuntimeClient,
  ConverseCommand,
  ConverseCommandInput,
} from '@aws-sdk/client-bedrock-runtime';
import { config } from '@config';
import { ActionPromptDto } from '@dto/action-prompt';
import { logger } from '@shared';

const modelId = config.get('bedrockModelId');

const client = new BedrockRuntimeClient({});

// Supported models: - https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html
export const invokeBedrockApi = async ({
  messages,
  maxTokens = 4096,
  topP = 0.7,
  topK = 200,
  stopSequences = [],
  temperature = 0.3,
}: ActionPromptDto): Promise<string> => {
  const input: ConverseCommandInput = {
    modelId,
    messages,
    inferenceConfig: {
      maxTokens,
      stopSequences,
      temperature,
      topP,
    },
    additionalModelRequestFields: {
      top_k: topK,
    },
  };

  const params = new ConverseCommand(input);

  logger.debug(`converse params: ${JSON.stringify(params)}`);

  try {
    const response = await client.send(params);

    logger.debug(`converse response: ${JSON.stringify(response)}`);

    if (!Array.isArray(response?.output?.message?.content))
      throw new Error('no response returned from model');

    if (!response.output.message.content[0]?.text)
      throw new Error('no text response returned from model');

    return response.output.message.content[0].text;
  } catch (error) {
    logger.error(`error: ${error}`);
    throw error;
  }
};
