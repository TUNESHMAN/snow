import { createIdentifiedRisksRules } from './identified-risks';

describe('identified-risks', () => {
  describe('create-rules', () => {
    it('should create the correct rules', () => {
      // arrange

      // act
      const result = createIdentifiedRisksRules();

      // assert
      expect(createIdentifiedRisksRules()).toMatchSnapshot();
    });
  });
});
