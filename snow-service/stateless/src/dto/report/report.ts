import { Entity } from '@dto/entity';

export type Report = {
  id: string;
  pk: string;
  sk: string;
  userId: string;
  clientId: string;
  created: string;
  updated: string;
  type: Entity;
  roleTypeId: string;
  sendEmail?: boolean;
  emailSubject: string;
  projectIds: string[];
  reminderDate: string;
  reminderDateCron?: string;
  TTL?: number;
};
