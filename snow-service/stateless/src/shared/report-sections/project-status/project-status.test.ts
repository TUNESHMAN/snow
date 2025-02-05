import { createProjectStatusRules } from './project-status';

describe('project-status', () => {
  describe('create-rules', () => {
    it('should create the correct rules', () => {
      // arrange // act
      const result = createProjectStatusRules();

      // assert
      expect(createProjectStatusRules()).toMatchSnapshot();
    });
  });
});
