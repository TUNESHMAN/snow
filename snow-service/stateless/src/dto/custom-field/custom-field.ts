import { Entity } from '@dto/entity';

export type BaseCustomField = {
  name: string;
  values?: string[];
  fieldType: string;
  description: string;
};

export type BaseCustomFields = BaseCustomField[];

export const CustomFields: BaseCustomFields = [
  {
    name: 'RAG',
    values: ['Red', 'Amber', 'Green'],
    fieldType: 'com.atlassian.jira.plugin.system.customfieldtypes:select',
    description:
      'This is the risk status of this individual issue in the project using Red, Amber, Green, and is used to specify the risk level of the issue',
  },
  {
    name: 'Status',
    values: ['On Schedule', 'Behind Schedule', 'Ahead of Schedule'],
    fieldType: 'com.atlassian.jira.plugin.system.customfieldtypes:select',
    description:
      'This is the project health status, indicating whether it is On Schedule, Behind Schedule, or Ahead of Schedule',
  },
  {
    name: 'SentimentV2',
    values: ['Positive', 'Negative', 'Neutral'],
    fieldType: 'com.atlassian.jira.plugin.system.customfieldtypes:select',
    description:
      'This is the team sentiment towards this individual issue in the project using Positive, Negative, Neutral, and is used to specify how the team is feeling towards this issue',
  },
  {
    name: 'Blockers',
    fieldType: 'com.atlassian.jira.plugin.system.customfieldtypes:textfield',
    description: 'Any blockers that affect the progress of this issue',
  },
  {
    name: 'Milestones',
    fieldType: 'com.atlassian.jira.plugin.system.customfieldtypes:textfield',
    description: 'Any milestones that have happened related to this issue',
  },
  {
    name: 'Dependencies',
    fieldType: 'com.atlassian.jira.plugin.system.customfieldtypes:textfield',
    description: 'Any dependencies that this issue has',
  },
  {
    name: 'Budget',
    fieldType: 'com.atlassian.jira.plugin.system.customfieldtypes:textfield',
    description: 'Any comments related to the budget that this issue has',
  },
  {
    name: 'Risks',
    fieldType: 'com.atlassian.jira.plugin.system.customfieldtypes:textfield',
    description: 'Any risks that this issue has',
  },
];

export type CustomField = {
  id: number;
  pk: string;
  sk: string;
  name: string;
  fieldType: string;
  description: string;
  clientId: string;
  created: string;
  updated: string;
  type: Entity;
  values?: string[];
};

export type CustomFieldResult = {
  id: number;
  name: string;
  fieldType: string;
  description: string;
  created: string;
  updated: string;
  values?: string[];
};
