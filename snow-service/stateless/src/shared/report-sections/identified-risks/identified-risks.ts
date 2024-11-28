export const createIdentifiedRisksRules = (): string => {
  return `
  <rule>Add a heading of 'Identified Risks' on a new line</rule>
  <rule>Using the body field from each comment, look for an update on the risks for the issue</rule>
  <rule>Count the total number of issues, and also the number of issues where the status is 'none' 'low' 'medium' 'high' or words to that effect</rule>
  <rule>Display the cummulative values for 'none' 'low' 'medium' 'high' summarized to match the users communication preferences.</rule>
  <rule>For every issue in the array, display the name of the issue, then the level of risk, and then a summary of the combinaton of each of the body fields from the comments, summarized to match the users communication preferences.</rule>
  <rule>Always use the communication preferences of the user and apply them to each issue, and don't use json in the response. If short paragraphs are asked for then write as little as possible but still do at least a sentence.</rule>
  `;
};
