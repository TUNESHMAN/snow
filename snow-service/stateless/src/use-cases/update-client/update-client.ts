import { getById, upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Client, PatchClient } from '@dto/client';
import { ForbiddenError } from '@errors/forbidden-error';
import { ResourceNotFoundError } from '@errors/resource-not-found';
import { schema as clientSchema } from '@schemas/client';
import { logger } from '@shared';
import { schemaValidator } from '@shared/schema-validator';

const serviceTableName = config.get('serviceTableName');

export const updateClient = async (
  clientId: string,
  updatedClient: PatchClient,
): Promise<Client> => {
  const client = await getById<Client>(
    {
      pk: `CLIENT#${clientId}`,
      sk: '#CLIENT',
    },
    serviceTableName,
  );

  if (!client) {
    throw new ResourceNotFoundError(`client not found for id ${clientId}`);
  }

  const activatedSoftware =
    client.softwareKey.toLowerCase() === updatedClient.softwareKey.toLowerCase()
      ? true
      : false;

  if (!activatedSoftware) {
    throw new ForbiddenError('The software key is not valid');
  } else {
    logger.info(`software for client ${clientId} successfully activated`);
  }

  const clientToUpdate: Client = {
    ...client,
    activated: activatedSoftware,
  };

  schemaValidator(clientSchema, clientToUpdate);

  await upsert<Client>(clientToUpdate, serviceTableName, clientId);

  return clientToUpdate;
};
