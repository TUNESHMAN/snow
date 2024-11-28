import { createBlockersRules } from './blockers';

describe('blockers', () => {
  describe('create-rules', () => {
    it('should create the correct rules', () => {
      // arrange

      // act
      const result = createBlockersRules();

      // assert
      expect(result).toMatchSnapshot();
    });
  });
});
