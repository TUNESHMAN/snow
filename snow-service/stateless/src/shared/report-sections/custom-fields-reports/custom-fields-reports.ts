import { invokeBedrockApi } from '@adapters/secondary/bedrock-adapter';
import { ActionPromptDto } from '@dto/action-prompt';
import { ModelActors } from '@dto/report';
import { buildCommsPreferences, logger, sanitizeJsonData } from '@shared';

export function createCustomFieldsReportsPrompt(
  sanitizedData: string,
  roleName?: string,
  builtPreferences?: string,
): string {
  return `
        ${ModelActors.HUMAN}
        As a user with a role of ${roleName ? roleName : 'Jira user'} who likes their communication preferences to be ${builtPreferences ? builtPreferences : 'concise paragraphs'}, 
        from the data given below, process it to produce the desired output. 
        The data is a JSON object consisting of multiple fields types, for example RAG and Sentiment, each being an object containing a description of the data as well as an array of issues containing the summary of an issue and the value relating to the custom field and in some instances also total counts for different fields. 
        Use the description for each field type to summarize the either the text value or the count of data for each field type, using HTML <p> tags or <ul> depending on the users communication preferences. 
        Use the issues array for each field type to summarize the results for every issue, using the issue summary to link the value and not the field name, using HTML <h4> <p> tags or <ul> depending on the users communication preferences. 
        Do not output the content of the description field directly, but do use it to give a text summary of the count values.
        
        For example, if the data contains a field type "RAG" with a description "Red, Amber, Green status counts" and counts { "Red": 5, "Amber": 3, "Green": 7 } and an issues array of ["value": "Red", "summary": "Connect to database"], 
        you could summarize it as follows:
        <h4>RAG status</h4>
        <ul>
          <li>Red: 5</li>
          <li>Amber: 3</li>
          <li>Green: 7</li>
        </ul>
        <p>There are 5 issues that are Red, 3 issues that are Amber, and 7 issues that are Green. The project is in a below average state with over half the issues Amber or Red.</p>
        <p>The issue Connect to database has a RAG status of Red</p>

        A second example could be if the data contains a field type "Blockers" with a description "Any blockers that affect the progress of this issue" and an issues array of ["value": "Dev environment went down", "summary": "Connect to database", 
        you could summarize as follows:
        <h4>Dependencies</h4>
        <p>The issue "Connect to database" has a dependency on getting the development environment running again</p>

        But always use the users communication preferences of ${builtPreferences ? builtPreferences : 'concise paragraphs'} to determine how to output the data, the above could be the result of a user who prefers concise paragraphs with bullet points, but the output should be longer if the user prefers detailed paragraphs, and there would be no bullet points used if they are not asked for.
        Only return the results without any explanations or preamble.
        
        Data: ${sanitizedData}
        ${ModelActors.ASSISTANT}
        `;
}

export const customFieldsReports = async (
  customFieldJSONData: string,
  roleName?: string,
  communicationPreferences?: string[],
): Promise<string> => {
  logger.info(`customFieldJSONData: ${customFieldJSONData}`);
  const sanitizedData = sanitizeJsonData(customFieldJSONData);
  logger.info(`sanitizedData: ${sanitizedData}`);

  const builtPreferences = buildCommsPreferences(communicationPreferences);

  const prompt = createCustomFieldsReportsPrompt(
    sanitizedData,
    roleName,
    builtPreferences,
  );

  logger.info(`prompt: ${prompt}`);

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
