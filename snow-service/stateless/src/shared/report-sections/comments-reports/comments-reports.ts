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
        from the data given below, process it to produce the desired output. Each item in the array is an issue, and has fields for status and summary and comments, which is an array containing an object with a body field and an updated field.
        Using the body field from each comment look for content to use in the specified rules. Order comments so the most recent comment with is used, and do the ordering based of the updated field. 
        Newer comments should override earlier comments and only use the most recent when creating the output.
        Rules for creating the output. 
        <rules>
            ${
              rules.length
                ? `
                  <rule>Only return the results without any explanations or preamble but do describe the variables being asked for</rule>
                  <rule>Return the results using HTML elements, leaving no text outside of either headings tags or paragraph tags, and don't use <bold> or <b> or <strong> styling on anything other than h1, h2, h3, h4 tags</rule>
                  <rule>If using headings and h3 hasnt been specified, use h4 tags</rule>
                ${rules}`
                : `
                  <rule>Only return the results without any explanations or preamble but do describe the variables being asked for</rule>
                  <rule>Return the results using HTML elements, leaving no text outside of either headings tags or paragraph tags, and don't use <bold> or <b> or <strong> styling on anything other than h1, h2, h3, h4 tags</rule>
                  <rule>If using headings and h3 hasnt been specified, use h4 tags</rule>
                  <rule>If bullet points are asked for in the communication preferences then for all bullet points use <ul> and <li> tags, but don't use <ul> and <li> tags at all and don't use list format at all otherwise</rule>
                  <rule>Do not use any color for highlighting or text styling. Avoid using inline styles or color codes.</rule>
                  <rule>Do not render any color code and its associated flag in the returned HTML.</rule>
                  <rule>If the comment has a body with a color code,remove the {color:#XXXXXX} formatting tags. Also, extract the text inside *[ ... ]* and move that extracted text to the end of the main comment, prefixed by a hyphen</rule>
                  <rule>If the comment contains an accountId. Put the accountId in front of the comment using the format comment (The user with accountId was tagged)</rule>
                  <rule>If the comment starts with *, make it a bullet point</rule>
                  <rule>Always use the communication preferences of ${builtPreferences ? builtPreferences : 'concise paragraphs'}, and don't use json in the response and no bullet points unless specifically mentioned in the communication preferences.</rule>
              `
            }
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
  const issuesWithComments = Object.values(issues).filter(
    (issue: any) => issue.comments && issue.comments.length > 0,
  );
  logger.debug(`ISSUES WITH COMMENTS START`);
  logger.debug(`${JSON.stringify(issuesWithComments)}`);
  logger.debug(`ISSUES WITH COMMENTS END`);
  const sanitizedData = sanitizeJsonDataAsString(issuesWithComments);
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

  logger.debug(`comments response: ${response}`);
  return response;
};
