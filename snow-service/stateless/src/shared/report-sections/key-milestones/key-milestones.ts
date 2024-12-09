export const createKeyMilestonesRules = (): string => {
  return `
  <rule>Add a heading of 'Key Milestones' on a new line</rule>
  <rule>Return the results using HTML elements</rule>
  <rule>If using headings, use h4 tags and style the headings with style="font-size: 16px; padding-top: 9px; font-family: Inter, sans-serif;"</rule>
  <rule>If using paragraphs, style the paragraphs with style="font-size: 16px; font-family: Inter, sans-serif;"</rule>
  <rule>Key Milestones denotes when Key deliverable are achieved.  In this instance we will use Epics to denote a Key Deliverable. The status will either be Done/In Progress/To-Do</rule>
  <rule>Display the values for the key milestones where possible for each epic, summarized to match the users communication preferences and specifying the counts for each.</rule>
`;
};
