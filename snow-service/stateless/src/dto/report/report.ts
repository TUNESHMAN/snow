import { Entity } from '@dto/entity/entity';

export type Report = {
  id: string;
  reminderDate: string;
  userEmail: string;
  created: string;
  updated: string;
  type: Entity;
};
