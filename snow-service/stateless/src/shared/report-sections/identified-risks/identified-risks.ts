export const createIdentifiedRisksRules = (): string => {
  return `
  <rule>Add an h3 heading of 'Identified Risks' on a new line</rule>
  <rule>Using the body field from each comment, look for an update on the risks for the issue</rule>
  <rule>Count the total number of issues, and also the number of issues where the status is 'none' 'low' 'medium' 'high' or words to that effect</rule>
  <rule>Display the cummulative values for 'none' 'low' 'medium' 'high' summarized to match the users communication preferences.</rule>
  <rule>For every issue in the array, display the name of the issue, then the level of risk, and then a summary of the combinaton of each of the body fields from the comments, summarized to match the users communication preferences.</rule>
  `;
};
