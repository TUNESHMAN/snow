
export const createSprintGoalRules = (sprintGoal: string): string => {
  return `
  <rule>Add an h3 heading of 'Sprint Goal' on a new line</rule>
  <rule>Add ${sprintGoal}</rule>
  `;
};
