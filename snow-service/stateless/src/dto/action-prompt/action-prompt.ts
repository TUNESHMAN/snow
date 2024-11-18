import { Message } from '@aws-sdk/client-bedrock-runtime';

export type ActionPromptDto = {
  messages: Message[];
  maxTokens?: number;
  stopSequences?: string[];
  temperature?: number;
  topP?: number;
  topK?: number;
};

export type PromptDto = {
  prompt: string;
  result: string;
};
