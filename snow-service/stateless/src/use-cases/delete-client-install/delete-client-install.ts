import {
  checkClientExists,
  deleteItemCustom,
  deleteItems,
  query,
} from '@adapters/secondary/database-adapter';
import { config } from '@config';

const serviceTableName = config.get('serviceTableName');
const addonTableName = config.get('addonTableName');

export const deleteClientInstall = async (clientId: string): Promise<void> => {
  await checkClientExists(clientId, serviceTableName);

  await deleteItemCustom(addonTableName, {
    clientKey: { S: clientId },
    key: { S: 'clientInfo' },
  });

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

  await deleteItems(serviceTableName, allItems);
};
