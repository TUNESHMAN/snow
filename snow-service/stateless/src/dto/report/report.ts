import { Entity } from '@dto/entity/entity';

export type Report = {
  id: string;
  pk: string;
  sk: string;
  reminderDate: string;
  userEmail: string;
  created: string;
  updated: string;
  type: Entity;
  reportTypeId: string;
  personaTypeId: string;
};
