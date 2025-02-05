import { createCommentsReportsPrompt } from './comments-reports';

describe('project-status', () => {
  describe('create-prompt', () => {
    it('should create the correct prompt with missing optional values', () => {
      // arrange
      const data = '{ test: 123 }';

      // act
      const result = createCommentsReportsPrompt(data, '');

      // assert
      expect(result).toMatchSnapshot();
    });

    it('should create the correct prompt with role and comms preferences set', () => {
      // arrange
      const data = '{ test: 123 }';

      // act
      const result = createCommentsReportsPrompt(
        data,
        '',
        'bullet points, concise',
        'CTO',
      );

      // assert
      expect(result).toMatchSnapshot();
    });
  });
});
