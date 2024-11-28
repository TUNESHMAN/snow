import { createSentimentRules } from './sentiment';

describe('sentiment', () => {
  describe('create-rules', () => {
    it('should create the correct rules', () => {
      // arrange

      // act
      // assert
      expect(createSentimentRules()).toMatchSnapshot();
    });
  });
});
