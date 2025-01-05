import {
  buildCommsPreferences,
  sanitizeJsonData,
  sanitizeJsonDataAsString,
} from './prompt-utils';

describe('prompt-utils', () => {
  describe('buildCommsPreferences', () => {
    it('should generate the correct output with an input given', () => {
      // arrange
      const preferences = ['concise', 'bullet points'];

      // act
      const result = buildCommsPreferences(preferences);

      // assert
      expect(result).toEqual('concise, bullet points');
    });

    it('should generate the correct output with no input given', () => {
      // arrange
      const preferences = undefined;

      // act
      const result = buildCommsPreferences(preferences);

      // assert
      expect(result).toEqual('concise paragraphs');
    });
  });

  describe('sanitizeJsonDataAsString', () => {
    it('should create the correct output', () => {
      // arrange
      const data = {
        validKey: 'validValue',
        controlChars: 'hello\x00world\x1F!',
        deleteChar: 'test\x7Fstring',
      };

      const expected = JSON.stringify({
        validKey: 'validValue',
        controlChars: 'helloworld!',
        deleteChar: 'teststring',
      });

      // act
      const result = sanitizeJsonDataAsString(data);

      // assert
      expect(result).toEqual(expected);
    });
  });

  describe('sanitizeJsonData', () => {
    it('should create the correct output', () => {
      // arrange
      const data = `{ "validKey": 'validValue', "controlChars": 'hello\x00world\x1F!', "deleteChar": 'test\x7Fstring', }`;

      const expected = `{ "validKey": 'validValue', "controlChars": 'helloworld!', "deleteChar": 'teststring', }`;

      // act
      const result = sanitizeJsonData(data);

      // assert
      expect(result).toEqual(expected);
    });
  });
});
