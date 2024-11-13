import { DecryptCommand, EncryptCommand, KMSClient } from '@aws-sdk/client-kms';
import { config } from '@config';
import { logger } from '@shared';

const kmsClient = new KMSClient();
const serviceTableKMSKey = config.get('serviceTableKMSKey');

export const encryptField = async (fieldValue: string): Promise<string> => {
  try {
    const encryptCommand = new EncryptCommand({
      KeyId: serviceTableKMSKey,
      Plaintext: Buffer.from(fieldValue),
    });

    const { CiphertextBlob } = await kmsClient.send(encryptCommand);
    return Buffer.from(CiphertextBlob as Uint8Array).toString('base64') ?? '';
  } catch (error) {
    logger.error(`error encrypting field: ${error}`);
    throw error;
  }
};

export const decryptField = async (encryptedField: string): Promise<string> => {
  try {
    const decryptCommand = new DecryptCommand({
      CiphertextBlob: Buffer.from(encryptedField, 'base64'),
    });

    const { Plaintext } = await kmsClient.send(decryptCommand);

    return Buffer.from(Plaintext as Uint8Array).toString('ascii');
  } catch (error) {
    logger.error(`error decrypting field: ${error}`);
    throw error;
  }
};
