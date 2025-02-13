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
        Using the status field look for an update on the the status, which may look like 'To Do' 'In Progress' 'Testing' 'In Code Review' 'Done'.
        Rules for creating the output.
        <rules>
          <rule>Add an h3 heading of 'Sprint Status' on a new line</rule>
          <rule>Only return the results without any explanations or preamble but do describe the variables being asked for</rule>
          <rule>Return the results using HTML elements, leaving no text outside of either headings tags or paragraph tags</rule>
          <rule>If using headings and h3 hasnt been specified, use h4 tags</rule>
          <rule>If bullet points are asked for in the communication preferences then for all bullet points use <ul> and <li> tags, but don't use <ul> and <li> tags at all and don't use list format at all otherwise</rule>
          <rule>Always use the communication preferences of ${builtPreferences ? builtPreferences : 'concise paragraphs'}, and don't use json in the response and no bullet points unless specifically mentioned in the communication preferences.</rule>
          <rule>Use the issueCounts object to get the values for total counts and status-based counts. If issueCounts is returning 0 for any of these values, then fall back to using the issues array to calculate the counts.</rule>
          <rule>If issueCounts returns 0, count the total number of issues, and also the number of issues where the status is 'To Do', 'In Progress', 'Testing', 'In Code Review', and 'Done' based on the issues array.</rule>
          <rule>Display the values for 'To Do', 'In Progress', 'Testing', 'In Code Review', and 'Done', summarized according to the user's communication preferences, and specifying the counts for each. If any count is 0, ensure the relevant message is shown or use the issues array for fallback.</rule>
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
  const issuesCounts = processIssues(issues);
  const modifiedIssues = { ...issues, ...issuesCounts };
  const sanitizedData = sanitizeJsonDataAsString(modifiedIssues);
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

/* Workaround solution for MVP. If new columns are added or renamed to the Jira board,
   this function must be updated accordingly to ensure accurate status counts. */
function processIssues(data: Record<string, any>) {
  let issues: Record<string, any>[] = data.issues ?? [];

  let toDoCount = issues.filter(
    (issue) => (issue.status?.name ?? '').toLowerCase() === 'to do',
  ).length;
  let inProgressCount = issues.filter(
    (issue) => (issue.status?.name ?? '').toLowerCase() === 'in progress',
  ).length;
  let inReviewCount = issues.filter(
    (issue) => (issue.status?.name ?? '').toLowerCase() === 'in review',
  ).length;
  let inTestingCount = issues.filter(
    (issue) => (issue.status?.name ?? '').toLowerCase() === 'qa testing',
  ).length;
  let doneCount = issues.filter(
    (issue) => (issue.status?.name ?? '').toLowerCase() === 'done',
  ).length;

  return {
    issueCounts: {
      totalCount: issues.length ?? 0,
      toDoCount: toDoCount,
      inProgressCount: inProgressCount,
      inReviewCount: inReviewCount,
      inTestingCount: inTestingCount,
      doneCount: doneCount,
    },
  };
}
