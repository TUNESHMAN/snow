import { invokeBedrockApi } from '@adapters/secondary/bedrock-adapter';
import { ActionPromptDto } from '@dto/action-prompt';
import { ModelActors } from '@dto/report';
import {
  buildCommsPreferences,
  logger,
  sanitizeJsonDataAsString,
} from '@shared';

export function createCommentsReportsPrompt(
  sanitizedData: string,
  rules: string,
  roleName?: string,
  builtPreferences?: string,
): string {
  return `
        ${ModelActors.HUMAN}
        As a ${roleName ? roleName : 'Jira user'} who likes their communication preferences to be ${builtPreferences ? builtPreferences : 'concise paragraphs'}, 
        from the data given below, process it to produce the desired output. Each item in the array is an issue, and has fields for comments, which is an array containing an object with a body field and an updated field.
        Using the body field from each comment look for content to use in the specified rules. Order comments so the most recent comment with is used, and do the ordering based of the updated field. 
        Newer comments should override earlier comments and only use the most recent when creating the output.
        Rules for creating the output. 
        <rules>
            <rule>Only return the results without any explanations or preamble but do describe the variables being asked for</rule>
            <rule>Return the results using HTML elements</rule>
            <rule>If using headings, use h4 tags and style the headings with style="font-size: 16px; padding-top: 9px; font-family: Inter, sans-serif;"</rule>
            <rule>If using paragraphs, style the paragraphs with style="font-size: 16px; font-family: Inter, sans-serif;"</rule>
            <rule>For all bullet points use <ul> and <li> tags and style the ul stags with style="font-size: 16px; font-family: Inter, sans-serif;"</rule>
            <rule>If there is nay text that you think should be highlighted then wrap it in a <span> tag styled with style="color: #218833;" for positive highlights or style ="color: #AC6501;" for other highlights</rule>
            ${rules}
        </rules>

        Data: ${sanitizedData}
        ${ModelActors.ASSISTANT}
        `;
}

export const commentsReports = async (
  issues: Record<string, any>,
  rules: string,
  roleName?: string,
  communcationPreferences?: string[],
): Promise<string> => {
  const sanitizedData = sanitizeJsonDataAsString(issues);
  const builtPreferences = buildCommsPreferences(communcationPreferences);

  const prompt = createCommentsReportsPrompt(
    sanitizedData,
    rules,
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
