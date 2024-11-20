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
  id: string;
  name: string;
  emailTitle: string;
  content: ContentTag[];
};

export type BaseRoleTypes = BaseRoleType[];

export const baseRoleTypes: BaseRoleType[] = [
  {
    id: '99d81e02-c751-4019-9b55-ab20c29986fe',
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
    id: 'dd4358c4-3d14-4fd0-a89d-80689148d6c1',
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
    id: '2a58b07c-ab03-4199-888d-401cca567467',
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
    id: 'ae25979c-f0a1-4162-bed1-2866770f255d',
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
    id: 'ff477884-f1a6-4594-a0a7-20c858d0278d',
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
