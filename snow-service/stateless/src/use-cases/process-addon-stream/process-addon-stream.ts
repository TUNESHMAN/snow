import { upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { AddonSettings } from '@dto/addon-settings';
import { Client } from '@dto/client';
import { Entity } from '@dto/entity';
import { schema as clientSchema } from '@schemas/client';
import { getISOString, logger, schemaValidator } from '@shared';

const serviceTableName = config.get('serviceTableName');

export async function processAddonStreamUseCase(
  addon: AddonSettings,
): Promise<Client> {
  const createdDate = getISOString();

  const values = JSON.parse(addon.val);

  const createdClientRecord: Client = {
    id: addon.clientKey,
    pk: `CLIENT#${addon.clientKey}`,
    sk: `#CLIENT`,
    type: Entity.Client,
    created: createdDate,
    updated: createdDate,
    oauthClientId: values.oauthClientId,
    sharedSecret: values.sharedSecret,
    baseUrl: values.baseUrl,
  };

  schemaValidator(clientSchema, createdClientRecord);

  await upsert<Client>(
    createdClientRecord,
    serviceTableName,
    createdClientRecord.id,
  );

  logger.info(`client record created for id ${createdClientRecord.id}`);

  return createdClientRecord;
}
