import { Entity } from '@dto/entity';

export enum ContentTag {
  Status = 'status',
  Risks = 'risks',
  Blockers = 'blockers',
  Dependencies = 'dependencies',
  Sentiment = 'sentiment',
  Milestones = 'milestones',
  Budget = 'budget',
  SprintStatus = 'sprintStatus',
  SprintGoal = 'sprintGoal',
  RAG = 'RAG',
  SentimentV2 = 'sentimentV2',
  CustomFields = 'CustomFields',
}

export type BaseRoleType = {
  id: string;
  name: string;
  content: ContentTag[];
};

export type BaseRoleTypes = BaseRoleType[];

export const baseRoleTypes: BaseRoleType[] = [
  {
    id: '99d81e02-c751-4019-9b55-ab20c29986fe',
    name: 'CTO',
    content: [ContentTag.Status, ContentTag.Risks],
  },
  {
    id: 'dd4358c4-3d14-4fd0-a89d-80689148d6c1',
    name: 'CBO',
    content: [ContentTag.Risks],
  },
  {
    id: '2a58b07c-ab03-4199-888d-401cca567467',
    name: 'CEO',
    content: [ContentTag.Status, ContentTag.Budget, ContentTag.Sentiment],
  },
  {
    id: 'ae25979c-f0a1-4162-bed1-2866770f255d',
    name: 'CFO',
    content: [ContentTag.Budget, ContentTag.Risks],
  },
  {
    id: 'ff477884-f1a6-4594-a0a7-20c858d0278d',
    name: 'CCO',
    content: [ContentTag.Risks],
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
};

export type RoleTypeResult = {
  id: string;
  name: string;
  clientId: string;
  created: string;
  updated: string;
  content: ContentTag[];
};
