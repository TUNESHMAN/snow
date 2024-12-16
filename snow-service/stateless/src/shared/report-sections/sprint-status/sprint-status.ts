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
          <rule>Add an h3 heading of 'Sprint Status' on a new line</rule>
          <rule>Only return the results without any explanations or preamble but do describe the variables being asked for</rule>
          <rule>Return the results using HTML elements, leaving no text outside of either headings tags or paragraph tags</rule>
          <rule>If using headings and h3 hasnt been specified, use h4 tags</rule>
          <rule>If bullet points are asked for in the communication preferences then for all bullet points use <ul> and <li> tags, but don't use <ul> and <li> tags at all and don't use list format at all otherwise</rule>
          <rule>If there is any text that you think should be highlighted then wrap it in a <span> tag styled with style="color: #218833;" for positive highlights or style ="color: #AC6501;" for other highlights, trying to only highlight 3 words maximum within each sentence</rule>
          <rule>Always use the communication preferences of ${builtPreferences ? builtPreferences : 'concise paragraphs'}, and don't use json in the response and no bullet points unless specifically mentioned in the communication preferences.</rule>
          <rule>Count the total number of issues, and also the number of issues where the status is 'To Do' 'In Progress' 'Testing' 'In Code Review' 'Done' or words to that effect.</rule>
          <rule>Display the values for 'To Do' 'In Progress' 'Testing' 'In Code Review' 'Done' summarized to match the users communication preferences and specifying the counts for each.</rule>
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
