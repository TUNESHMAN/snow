import { createRAGOutput, createSentimentOutput } from './report-templates';

describe('reg', () => {
  describe('create-rag-output', () => {
    it('should create the correct output', () => {
      // arrange // act // assert
      expect(
        createRAGOutput(
          [{ fields: { ['test']: { Red: 0, Amber: 0, Green: 1 } } }],
          'test',
        ),
      ).toMatchSnapshot();
    });
  });
});

describe('sentiment', () => {
  describe('create-sentiment-output', () => {
    it('should create the correct output', () => {
      // arrange // act // assert
      expect(
        createSentimentOutput(
          [{ fields: { ['test']: { Positive: 0, Negative: 0, Neutral: 1 } } }],
          'test',
        ),
      ).toMatchSnapshot();
    });
  });
});
