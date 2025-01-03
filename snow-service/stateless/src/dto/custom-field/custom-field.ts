import { Entity } from '@dto/entity';


export type BaseCustomField = {
  name: string;
  values: string[];
};

export type BaseCustomFields = BaseCustomField[];

export const CustomFields: BaseCustomFields = [
  {
    name: 'RAG',
    values: [
      'Red', 'Amber', 'Green'
    ],
  },
];

export type CustomField = {
  id: string;
  pk: string;
  sk: string;
  name: string;
  clientId: string;
  created: string;
  updated: string;
  type: Entity;
  values: string[];
};

export type CustomFieldResult = {
  id: string;
  name: string;
  created: string;
  updated: string;
  values: string[];
};
