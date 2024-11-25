import { logger } from '@shared/logger';

import { CommsPreferences } from '@dto/communication-preferences/';

export const getCommunicationPreferences = (clientId: string): string[] => {
  logger.debug(`returning communication preferences for client ${clientId}`);
  return Object.values(CommsPreferences);
};
