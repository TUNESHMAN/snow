import { createCustomFieldsReportsPrompt } from './custom-fields-reports';

describe('custom-fields-reports', () => {
  describe('create-prompt', () => {
    it('should create the correct prompt with missing optional values', () => {
      // arrange
      const data = '{ test: 123 }';

      // act
      const result = createCustomFieldsReportsPrompt(data, '');

      // assert
      expect(result).toMatchSnapshot();
    });

    it('should create the correct prompt with role and comms preferences set', () => {
      // arrange
      const data = '{ test: 123 }';

      // act
      const result = createCustomFieldsReportsPrompt(
        data,
        'bullet points, concise',
        'CTO',
      );

      // assert
      expect(result).toMatchSnapshot();
    });
  });
});
