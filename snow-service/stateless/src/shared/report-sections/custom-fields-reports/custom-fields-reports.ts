import { invokeBedrockApi } from '@adapters/secondary/bedrock-adapter';
import { ActionPromptDto } from '@dto/action-prompt';
import { ModelActors } from '@dto/report';
import {
  buildCommsPreferences,
  logger,
  sanitizeJsonData,
} from '@shared';

export function createCustomFieldsReportsPrompt(
  sanitizedData: string,
  roleName?: string,
  builtPreferences?: string,
): string {
  return `
        ${ModelActors.HUMAN}
        As a ${roleName ? roleName : 'Jira user'} who likes their communication preferences to be ${builtPreferences ? builtPreferences : 'concise paragraphs'}, 
        from the data given below, process it to produce the desired output. The data is a JSON object consisting of total counts for different fields and a description of the data. 
        Use the description and the users communication preferences to summarize the data, using the number of values for each field, using HTML <p> tags or <ul> depending on the users communication preferences. Do not output the content of the description field.
        Only return the results without any explanations or preamble but do describe the variables being asked for

        Data: ${sanitizedData}
        ${ModelActors.ASSISTANT}
        `;
}

export const customFieldsReports = async (
  customFieldJSONData: string,
  roleName?: string,
  communicationPreferences?: string[],
): Promise<string> => {
  const sanitizedData = sanitizeJsonData(customFieldJSONData);
  const builtPreferences = buildCommsPreferences(communicationPreferences);

  const prompt = createCustomFieldsReportsPrompt(
    sanitizedData,
    roleName,
    builtPreferences,
  );

  const statusPrompt: ActionPromptDto = {
    messages: [
      {
        role: 'user',
        content: [
          {
            text: prompt,
          },
        ],
      },
    ],
  };

  const response = await invokeBedrockApi(statusPrompt);

  logger.debug(`response: ${response}`);
  return response;
};
