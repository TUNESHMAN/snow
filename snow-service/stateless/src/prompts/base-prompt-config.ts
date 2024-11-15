import { ActionPromptDto } from '@dto/action-prompt';

export const basePrompt: ActionPromptDto = {
  prompt: '',
  max_tokens_to_sample: 500,
  stop_sequences: [],
  contentType: 'application/json',
  accept: '*/*',
  top_p: 0.7,
  temperature: 0.3,
  top_k: 200,
};
