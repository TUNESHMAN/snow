import { invokeBedrockApi } from '@adapters/secondary/bedrock-adapter';
import { ActionPromptDto } from '@dto/action-prompt';
import { ModelActors } from '@dto/report';
import {
  buildCommsPreferences,
  logger,
  sanitizeJsonDataAsString,
} from '@shared';

export function createSprintStatusPrompt(
  sanitizedData: string,
  roleName?: string,
  builtPreferences?: string,
): string {
  return `
        ${ModelActors.HUMAN}
        As a ${roleName ? roleName : 'Jira user'} who likes their communication preferences to be ${builtPreferences ? builtPreferences : 'concise paragraphs'}, 
        from the data given below, process it to produce the desired output. Each item in the array is an issue, and has fields for for status and summary.
        Using the status field look for an update on the the status, which may look like 'To Do' 'In Progress' 'Testing' 'In Code Review' 'Done' or words to that effect.
        Rules for creating the output. 
        <rules>
            <rule>Add a heading of 'Sprint Status' on a new line</rule>
            <rule>Return the results using HTML elements</rule>
            <rule>If using headings, use h4 tags and style the headings with style="font-size: 16px; padding-top: 9px; font-family: Inter, sans-serif;"</rule>
            <rule>If using paragraphs, style the paragraphs with style="font-size: 16px; font-family: Inter, sans-serif;"</rule>
            <rule>Count the total number of issues, and also the number of issues where the status is 'To Do' 'In Progress' 'Testing' 'In Code Review' 'Done' or words to that effect.</rule>
            <rule>Display the values for 'To Do' 'In Progress' 'Testing' 'In Code Review' 'Done' summarized to match the users communication preferences and specifying the counts for each.</rule>
            <rule>Only return the results without any explanations or preamble but do describe the variables being asked for</rule>
            <rule>Always use the communication preferences of the user and apply them to each issue, and don't use json in the response. If short paragraphs are asked for then write as little as possible but still do at least a sentence.</rule>
        </rules>

        Data: ${sanitizedData}
        ${ModelActors.ASSISTANT}
        `;
}

export const sprintStatus = async (
  issues: Record<string, any>,
  roleName?: string,
  communcationPreferences?: string[],
): Promise<string> => {
  const sanitizedData = sanitizeJsonDataAsString(issues);
  const builtPreferences = buildCommsPreferences(communcationPreferences);

  const prompt = createSprintStatusPrompt(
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
