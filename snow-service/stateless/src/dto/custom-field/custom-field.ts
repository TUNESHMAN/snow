import { Entity } from '@dto/entity';

export type BaseCustomField = {
  name: string;
  values: string[];
  description: string;
};

export type BaseCustomFields = BaseCustomField[];

export const CustomFields: BaseCustomFields = [
  {
    name: 'RAG',
    values: ['Red', 'Amber', 'Green'],
    description:
      'This is the risk status of this individual issue in the project using Red, Amber, Green, and is used to specify the risk level of the issue',
  },
  {
    name: 'SentimentV2',
    values: ['Positive', 'Negative', 'Neutral'],
    description:
      'This is the team sentiment towards this individual issue in the project using Positive, Negative, Neutral, and is used to specify how the team is feeling towards this issue',
  },
];

export type CustomField = {
  id: number;
  pk: string;
  sk: string;
  name: string;
  description: string;
  clientId: string;
  created: string;
  updated: string;
  type: Entity;
  values: string[];
};

export type CustomFieldResult = {
  id: number;
  name: string;
  description: string;
  created: string;
  updated: string;
  values: string[];
};
