import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Readable } from 'stream';

const client = new S3Client();

export async function putObject(
  bucketName: string,
  key: string,
  body: string | Uint8Array | Buffer | Readable,
): Promise<void> {
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: body,
  });

  const responseS3 = await client.send(command);

  if (!responseS3) {
    throw new Error('Error uploading to S3');
  }
}

export async function deleteObject(
  bucketName: string,
  key: string,
): Promise<void> {
  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: key,
  });

  const responseS3 = await client.send(command);

  if (!responseS3) {
    throw new Error('Error deleting object from S3');
  }
}

export async function getObject(
  bucketName: string,
  key: string,
): Promise<string> {
  try {
    const command = new GetObjectCommand({ Bucket: bucketName, Key: key });
    const response = await client.send(command);
    const streamToString = (stream: Readable): Promise<string> =>
      new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('error', reject);
        stream.on('end', () =>
          resolve(Buffer.concat(chunks).toString('utf-8')),
        );
      });
    return streamToString(response.Body as Readable);
  } catch (e) {
    throw new Error('Error getting object from S3');
  }
}
