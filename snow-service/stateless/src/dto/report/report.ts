import { Entity } from '@dto/entity';

export type Report = {
  id: string;
  pk: string;
  sk: string;
  reminderDate: string;
  userEmail: string;
  userId: string;
  clientId: string;
  created: string;
  updated: string;
  type: Entity;
  roleTypeId: string;
  sendEmail?: boolean;
  content?: string;
  projectIds: string[];
};
