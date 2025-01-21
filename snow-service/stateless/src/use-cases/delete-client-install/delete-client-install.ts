import {
  checkClientExists,
  deleteItemCustom,
  deleteItems,
  getById,
  query,
} from '@adapters/secondary/database-adapter';
import { deleteCustomField } from '@adapters/secondary/jira-adapter';
import { config } from '@config';
import { Client } from '@dto/client';
import { logger } from '@shared/logger';

const serviceTableName = config.get('serviceTableName');
const addonTableName = config.get('addonTableName');

export const deleteClientInstall = async (clientId: string): Promise<void> => {
  await checkClientExists(clientId, serviceTableName);

  const client = await getById<Client>(
    { pk: `CLIENT#${clientId}`, sk: '#CLIENT' },
    serviceTableName,
  );

  let allItems: any[] = [];
  let startKey;
  let count = 0;
  do {
    const response: {
      items: Record<string, any>[];
      lastEvaluatedKey?: Record<string, any>;
    } = await query<Record<string, any>>(
      serviceTableName,
      '#pk = :pk',
      { ':pk': `CLIENT#${clientId}` },
      { '#pk': 'pk' },
      undefined,
      50,
      undefined,
      undefined,
      true,
      startKey,
      true,
    );
    allItems = [...allItems, ...response.items];
    startKey = response.lastEvaluatedKey;

    count++;
  } while (startKey && count < 10);

  for (const item of allItems) {
    if (item.sk.startsWith('CUSTOMFIELD#')) {
      try {
        await deleteCustomField(item.id, client);
      } catch (error) {
        logger.error(
          `Error deleting custom field ${item.id}: ${error}`,
        );
      }
    }
  }

  await deleteItemCustom(addonTableName, {
    clientKey: { S: clientId },
    key: { S: 'clientInfo' },
  });

  await deleteItems(serviceTableName, allItems);
};
