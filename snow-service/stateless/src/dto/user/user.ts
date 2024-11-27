import { Entity } from '@dto/entity';

export type User = {
  id: string;
  pk: string;
  sk: string;
  email: string;
  firstName: string;
  surname: string;
  clientId: string;
  created: string;
  updated: string;
  type: Entity;
  communicationPreferences: string[];
  jiraUserId: string;
};

export type UserResult = {
  id: string;
  email: string;
  firstName: string;
  surname: string;
  clientId: string;
  created: string;
  updated: string;
  communicationPreferences: string[];
  jiraUserId: string;
};
