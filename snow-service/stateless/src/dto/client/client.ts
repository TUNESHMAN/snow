import { Entity } from '@dto/entity/entity';

export type Client = {
  id: string;
  pk: string;
  sk: string;
  oauthClientId: string;
  sharedSecret: string;
  baseUrl: string;
  created: string;
  updated: string;
  type: Entity;
  key: string;
  activated: boolean;
  softwareKey: string;
};

export type ClientResult = {
  id: string;
  created: string;
  updated: string;
  activated: boolean;
  baseUrl: string;
};

export type PatchClient = {
  softwareKey: string;
};
