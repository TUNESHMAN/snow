export const createBlockersRules = (): string => {
  return `
  <rule>Add a heading of 'Blockers' on a new line</rule>
  <rule>Using all of the comments in the issue describe any blockers mentioning the following where possible: What is Blocked, Why is it Blocked, How do we Unblock it, Likely Date to Unblock, Any Concerns/risks to the Sprint</rule>
  `;
};
