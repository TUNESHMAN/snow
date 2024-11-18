import { createProjectStatusPrompt } from './project-status';

describe('project-status', () => {
  describe('create-prompt', () => {
    it('should create the correct prompt with missing optional values', () => {
      // arrange
      const data = '{ test: 123 }';

      // act
      const result = createProjectStatusPrompt(data);

      // assert
      expect(result).toMatchSnapshot();
    });

    it('should create the correct prompt with role and comms preferences set', () => {
      // arrange
      const data = '{ test: 123 }';

      // act
      const result = createProjectStatusPrompt(
        data,
        'bullet points, concise',
        'CTO',
      );

      // assert
      expect(result).toMatchSnapshot();
    });
  });
});
