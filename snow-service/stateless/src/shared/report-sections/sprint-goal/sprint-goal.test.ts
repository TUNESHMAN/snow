import { createSprintGoalRules } from './sprint-goal';

describe('sprint-goal', () => {
  describe('create-rules', () => {
    it('should create the correct rules', () => {
      // arrange

      // act

      // assert
      expect(createSprintGoalRules('Complete the sprint')).toMatchSnapshot();
    });
  });
});
