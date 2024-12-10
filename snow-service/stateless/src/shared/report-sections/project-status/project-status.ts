export const createProjectStatusRules = (): string => {
  return `
  <rule>Add a heading of 'Project Status' on a new line</rule>
  <rule>Return the results using HTML elements</rule>
  <rule>If using headings, use h4 tags and style the headings with style="font-size: 16px; padding-top: 9px; font-family: Inter, sans-serif;"</rule>
  <rule>If using paragraphs, style the paragraphs with style="font-size: 16px; font-family: Inter, sans-serif;"</rule>
  <rule>Count the total number of epics, and also the number of epics where the status is 'on schedule' 'behind schedule' 'ahead of schedule' or words to that effect.</rule>
  <rule>Display the values for 'on schedule' 'behind schedule' 'ahead of schedule' summarized to match the users communication preferences and specifying the counts for each.</rule>
`;
};
