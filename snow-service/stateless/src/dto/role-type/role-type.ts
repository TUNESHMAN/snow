import { Entity } from '@dto/entity';

export enum ContentTag {
  Status = 'status',
  Risks = 'risks',
  Capacity = 'capacity',
  Debt = 'debt',
  Revenue = 'revenue',
  Expansion = 'expansion',
  Alignment = 'alignment',
  Partnerships = 'partnerships',
  Budget = 'budget',
  Scope = 'scope',
  Sentiment = 'sentiment',
  Timesheets = 'timesheets',
  Invoiced = 'invoiced',
  CashFlow = 'cashflow',
  Satisfaction = 'satisfaction',
  Deliverables = 'deliverables',
  Feedback = 'feedback',
  Quality = 'quality',
}

export type BaseRoleType = {
  name: string;
  emailTitle: string;
  content: ContentTag[];
};

export type BaseRoleTypes = BaseRoleType[];

export const baseRoleTypes: BaseRoleType[] = [
  {
    name: 'CTO',
    emailTitle: 'CTO Report',
    content: [
      ContentTag.Status,
      ContentTag.Risks,
      ContentTag.Capacity,
      ContentTag.Debt,
    ],
  },
  {
    name: 'CBO',
    emailTitle: 'CBO Report',
    content: [
      ContentTag.Revenue,
      ContentTag.Expansion,
      ContentTag.Alignment,
      ContentTag.Partnerships,
      ContentTag.Risks,
    ],
  },
  {
    name: 'CEO',
    emailTitle: 'CEO Report',
    content: [
      ContentTag.Status,
      ContentTag.Budget,
      ContentTag.Scope,
      ContentTag.Sentiment,
    ],
  },
  {
    name: 'CFO',
    emailTitle: 'CFO Report',
    content: [
      ContentTag.Timesheets,
      ContentTag.Budget,
      ContentTag.Invoiced,
      ContentTag.CashFlow,
      ContentTag.Risks,
    ],
  },
  {
    name: 'CCO',
    emailTitle: 'CCO Report',
    content: [
      ContentTag.Satisfaction,
      ContentTag.Deliverables,
      ContentTag.Feedback,
      ContentTag.Quality,
      ContentTag.Risks,
    ],
  },
];

export type RoleType = {
  id: string;
  pk: string;
  sk: string;
  name: string;
  clientId: string;
  created: string;
  updated: string;
  type: Entity;
  content: ContentTag[];
  emailTitle: string;
};
