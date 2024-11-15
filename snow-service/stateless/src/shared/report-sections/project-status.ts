import {
  ModelResponses,
  invokeBedrockApi,
} from '@adapters/secondary/bedrock-adapter';
import { ActionPromptDto } from '@dto/action-prompt';
import { ModelActors } from '@dto/report';
import { basePrompt, reportPrompt } from '@prompts';

export const projectStatus = async (
  epics: Record<string, any>,
): Promise<string> => {
  const statusPrompt: ActionPromptDto = { ...basePrompt };

  statusPrompt.prompt = `
  ${ModelActors.HUMAN}
  ${JSON.stringify(epics).replace(/[\x00-\x1F\x7F]/g, '')}
  ${reportPrompt}
  ${ModelActors.ASSISTANT}
  `;

  const response: ModelResponses = await invokeBedrockApi(statusPrompt);

  return response[0].text;
};
