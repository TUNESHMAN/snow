export const createProjectStatusRules = (): string => {
  return `
  <rule>Add an h3 heading of 'Project Status' on a new line</rule>
  <rule>Only return the results without any explanations or preamble but do describe the variables being asked for</rule>
  <rule>Return the results using HTML elements, leaving no text outside of either headings tags or paragraph tags</rule>
  <rule>If using headings and h3 hasnt been specified, use h4 tags</rule>
  <rule>If bullet points are asked for in the communication preferences then for all bullet points use <ul> and <li> tags, but don't use <ul> and <li> tags at all and don't use list format at all otherwise</rule>
  <rule>If there is any text that you think should be highlighted then wrap it in a <span> tag styled with style="color: #218833;" for positive highlights or style ="color: #AC6501;" for other highlights, trying to only highlight 3 words maximum within each sentence</rule>
  <rule>Count the total number of epics, and also the number of epics where the status is 'on schedule' 'behind schedule' 'ahead of schedule' or words to that effect.</rule>
  <rule>Display the values for 'on schedule' 'behind schedule' 'ahead of schedule' summarized to match the users communication preferences and specifying the counts for each.</rule>
`;
};
