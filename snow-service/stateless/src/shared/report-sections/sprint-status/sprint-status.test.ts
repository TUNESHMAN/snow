import { createSprintStatusPrompt } from './sprint-status';

describe('sprint-status', () => {
  describe('create-prompt', () => {
    it('should create the correct prompt with missing optional values', () => {
      // arrange
      const data = '{ test: 123 }';

      // act

      // assert
      expect(createSprintStatusPrompt(data)).toMatchSnapshot();
    });

    it('should create the correct prompt with role and comms preferences set', () => {
      // arrange
      const data = '{ test: 123 }';

      // act
      const result = createSprintStatusPrompt(
        data,
        'bullet points, concise',
        'CTO',
      );

      // assert
      expect(result).toMatchSnapshot();
    });
  });
});
