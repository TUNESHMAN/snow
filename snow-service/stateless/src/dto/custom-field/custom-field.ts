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
    values: [
      'Red', 'Amber', 'Green'
    ],
    description: "Risk status of the project using Red, Amber, Green"
  },
  {
    name: 'SentimentV2',
    values: [
      'Positive', 'Negative', 'Neutral'
    ],
    description: "Team sentiment towards the project using Positive, Negative, Neutral"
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
