import { Entity } from '@dto/entity/entity';

export type Client = {
  id: string;
  pk: string;
  sk: string;
  created: string;
  updated: string;
  type: Entity;
};
