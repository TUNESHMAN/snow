import { createKeyMilestonesRules } from './key-milestones';

describe('key-milestones', () => {
  describe('create-rules', () => {
    it('should create the correct rules', () => {
      // arrange // act
      const result = createKeyMilestonesRules();

      // assert
      expect(createKeyMilestonesRules()).toMatchSnapshot();
    });
  });
});
