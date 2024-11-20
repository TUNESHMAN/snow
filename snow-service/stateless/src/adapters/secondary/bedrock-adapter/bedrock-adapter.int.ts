import { invokeBedrockApi } from './bedrock-adapter';

describe('bedrock-adapter', () => {
  it('should return the correct value on success when calling bedrock with 1 + 3', async () => {
    // arrange / act
    const result = await invokeBedrockApi({
      messages: [
        {
          role: 'user',
          content: [
            {
              text: 'Human:Only returning the number on its own what is 1 + 3. Assistant:',
            },
          ],
        },
      ],
    });

    // assert
    expect(result).toEqual('4');
  });

  it('should return the correct value on success when calling bedrock with number of letters for dog', async () => {
    // arrange / act
    const result = await invokeBedrockApi({
      messages: [
        {
          role: 'user',
          content: [
            {
              text: 'Human:How many characters is the letter dog returning the number only. Assistant:',
            },
          ],
        },
      ],
    });

    // assert
    expect(result).toEqual('3');
  });
});
