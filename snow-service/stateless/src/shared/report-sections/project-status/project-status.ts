import { invokeBedrockApi } from '@adapters/secondary/bedrock-adapter';
import { ActionPromptDto } from '@dto/action-prompt';
import { ModelActors } from '@dto/report';
import {
  buildCommsPreferences,
  logger,
  sanitizeJsonDataAsString,
} from '@shared';

export function createProjectStatusPrompt(
  sanitizedData: string,
  roleName?: string,
  builtPreferences?: string,
): string {
  return `
        ${ModelActors.HUMAN}
        As a ${roleName ? roleName : 'Jira user'} who likes their communication preferences to be ${builtPreferences ? builtPreferences : 'concise paragraphs'}, 
        from the data given below, process it to produce the desired output. Each item in the array is an Epic, and has fields for comments, which is an array containing an object with a body field and an updated field.
        Using the body field from each comment, look for an update on the the project status, which may look like 'on schedule' 'behind schedule' 'ahead of schedule' or words to that effect.
        Order comments so the most recent comment with a project status is used, and do the ordering based of the updated field. 
        Don't use project status from earlier comments only use the most recent when creating the output.
        Rules for creating the output. 
        <rules>
            <rule>Add a heading of 'Project Status' on a new line</rule>
            <rule>Return the results using HTML elements</rule>
            <rule>If using headings, use h4 tags and style the headings with style="font-size: 16px; padding-top: 9px; font-family: Inter, sans-serif;"</rule>
            <rule>If using paragraphs, style the paragraphs with style="font-size: 16px; font-family: Inter, sans-serif;"</rule>
            <rule>Count the total number of epics, and also the number of epics where the status is 'on schedule' 'behind schedule' 'ahead of schedule' or words to that effect.</rule>
            <rule>Display the values for 'on schedule' 'behind schedule' 'ahead of schedule' summarized to match the users communication preferences and specifying the counts for each.</rule>
            <rule>For each epic in the array, display the name of the epic and then a summary of the combinaton of each of the body fields from the comments, summarized to match the users communication preferences.</rule>
            <rule>Only return the results without any explanations or preamble but do describe the variables being asked for</rule>
            <rule>Always use the communication preferences of the user and apply them to each Epic, and don't use json in the response. If short paragraphs are asked for then write as little as possible but still do at least a sentence.</rule>
        </rules>

        Data: ${sanitizedData}
        ${ModelActors.ASSISTANT}
        `;
}

export const projectStatus = async (
  epics: Record<string, any>,
  roleName?: string,
  communcationPreferences?: string[],
): Promise<string> => {
  const sanitizedData = sanitizeJsonDataAsString(epics);
  const builtPreferences = buildCommsPreferences(communcationPreferences);

  const prompt = createProjectStatusPrompt(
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
