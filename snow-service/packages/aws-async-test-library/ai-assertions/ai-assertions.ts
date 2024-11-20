import {
  BedrockRuntimeClient,
  ConverseCommand,
  ConverseCommandInput,
  Message,
} from '@aws-sdk/client-bedrock-runtime';

export type ActionPromptDto = {
  messages: Message[];
  maxTokens: number;
  stopSequences: string[];
  temperature: number;
  topP: number;
  topK: number;
};

export enum Tone {
  neutral = 'neutral',
  happy = 'happy',
  sad = 'sad',
  angry = 'angry',
}

export const AssertionsMet = {
  yes: true,
  no: false,
};

export type AssertionResponse = {
  assertionsMet: typeof AssertionsMet;
  score: number;
  tone: Tone;
  explanation: string;
};

export interface ResponseAssertionsInput {
  prompt: string;
  text: string;
  modelId?: string;
  maxTokens?: number;
  topP?: number;
  topK?: number;
  stopSequences?: string[];
  temperature?: number;
}

const client = new BedrockRuntimeClient({});

// Supported models: - https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html
const invokeBedrockApi = async (
  actionPromptDto: ActionPromptDto,
  modelId: string,
): Promise<string> => {
  const { maxTokens, messages, topP, topK, temperature, stopSequences } =
    actionPromptDto;

  const input: ConverseCommandInput = {
    modelId,
    messages,
    inferenceConfig: {
      maxTokens,
      stopSequences,
      temperature,
      topP,
    },
    additionalModelRequestFields: {
      top_k: topK,
    },
  };

  const params = new ConverseCommand(input);

  try {
    const response = await client.send(params);

    if (!Array.isArray(response?.output?.message?.content))
      throw new Error('no response returned from model');

    if (!response.output.message.content[0]?.text)
      throw new Error('no text response returned from model');

    return response.output.message.content[0].text;
  } catch (error) {
    throw error;
  }
};

export async function responseAssertions({
  prompt,
  text,
  modelId = 'anthropic.claude-3-haiku-20240307-v1:0',
  maxTokens = 500,
  topP = 0.7,
  topK = 200,
  stopSequences = [],
  temperature = 0.3,
}: ResponseAssertionsInput): Promise<AssertionResponse> {
  const assertionPrompt: Message[] = [
    {
      role: 'user',
      content: [
        {
          text: `Analyze the following text and assertions to return:

1. A single overall confidence score (0-10) where:
   * 10 = All assertions perfectly match
   * 7-9 = Most assertions strongly match
   * 4-6 = Some assertions partially match  
   * 0-3 = Few or no assertions match

2. A single boolean 'assertionsMet' value which is true only if the confidence score is equal to or greater than 7.
   * Case-sensitive where specified
   * Partial matches should be flagged

3. A clear explanation of the scoring rationale as one string value which covers each of the assertions and the values.

4. The emotional tone (neutral, angry, happy, or sad) based on:
   - Emotional words and phrases
   - Punctuation and emphasis
   - Overall context

Return results in a single JSON object.

Return JSON with:
    {
        "assertionsMet": boolean,
        "score": number,
        "tone": string,
        "explanation": string
    } 

Text:

"${text}"

Assertions:

 ${prompt}

.Assistant:`,
        },
      ],
    },
  ];

  const result = await invokeBedrockApi(
    {
      messages: assertionPrompt,
      maxTokens,
      stopSequences,
      temperature,
      topP,
      topK,
    },
    modelId,
  );

  return JSON.parse(result.replace(/[\x00-\x1F\x7F]/g, ''));
}
