import { ActionPromptDto } from '@dto/action-prompt';
import { invokeBedrockApi, ModelResponses } from './bedrock-adapter';

describe('bedrock-adapter', () => {
  it('should return the correct value on success when calling bedrock with 1 + 3', async () => {
    // arrange
    const params: ActionPromptDto = {
      prompt:
        'Human:Only returning the number on its own what is 1 + 3. Assistant:',
      max_tokens_to_sample: 100,
      stop_sequences: [],
      contentType: 'application/json',
      accept: '*/*',
      top_p: 0.9,
      temperature: 0.5,
      top_k: 5,
    };

    // act
    const result: ModelResponses = await invokeBedrockApi(params);

    // assert
    expect(result[0].text).toEqual('4');
  });

  it('should return the correct value on success when calling bedrock with number of letters for dog', async () => {
    // arrange
    const params: ActionPromptDto = {
      prompt:
        'Human:How many characters is the letter dog returning the number only. Assistant:',
      max_tokens_to_sample: 100,
      stop_sequences: [],
      contentType: 'application/json',
      accept: '*/*',
      top_p: 0.9,
      temperature: 0.5,
      top_k: 5,
    };

    // act
    const result: ModelResponses = await invokeBedrockApi(params);

    // assert
    expect(result[0].text).toEqual('3');
  });
});
