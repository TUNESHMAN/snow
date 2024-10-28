import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import { logger } from '@shared';

const sqsClient = new SQSClient();

export async function publishMessage<T>(
  queueUrl: string,
  messageBody: T,
  messageGroupId?: string,
  messageDeduplicationId?: string,
  delaySeconds?: number,
) {
  const body = JSON.stringify(messageBody);

  const command = new SendMessageCommand({
    QueueUrl: queueUrl,
    MessageBody: body,
    MessageGroupId: messageGroupId,
    MessageDeduplicationId: messageDeduplicationId,
    DelaySeconds: delaySeconds,
  });

  try {
    const response = await sqsClient.send(command);
    logger.debug(`message sent successfully: ${response.MessageId}`);
  } catch (error) {
    logger.error(`error sending message: ${error}`);
    throw error;
  }
}
