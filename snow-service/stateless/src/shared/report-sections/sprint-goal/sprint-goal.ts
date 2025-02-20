// export const createSprintGoalRules = (sprintGoal: string): string => {
//   return `
//   <rule>Add an h3 heading of 'Sprint Goal' on a new line</rule>
//   <rule>Add ${sprintGoal} below using the user's communication preferences and inside of a paragraph element</rule>
//   `;
// };

export const createSprintGoalRules = (sprintGoal: string): string => {
  return `
  <rule>Add an h3 heading of 'Sprint Goal' on a new line</rule>
  <rule>Add a paragraph tag containing ${sprintGoal}</rule>
  `;
};
