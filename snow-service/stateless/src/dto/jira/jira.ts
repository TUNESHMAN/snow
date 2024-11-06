export type ApiArrayResponse = {
  maxResults: number;
  startAt: number;
  total: number;
  isLast: boolean;
};

export type Board = {
  id: number;
  self: string;
  name: string;
  type: 'scrum' | 'kanban';
};

export interface BoardsResponse extends ApiArrayResponse {
  values: Board[];
}

export interface IssueResponse extends ApiArrayResponse {
  expand: 'names,schema';
  issues: Issue[];
}

export type Issue = {
  expand: string;
  id: string;
  self: string;
  key: string;
  fields: Fields;
};

type Fields = {
  timetracking: TimeTracking;
  project: Project;
  epic: Epic;
  updated: number;
  description: string;
  flagged: boolean;
  sprint: Sprint;
  comment: Comment[];
  closedSprints: ClosedSprint[];
  worklog: Worklog[];
  [key: string]: any;
};

type TimeTracking = {
  originalEstimate: string;
  remainingEstimate: string;
  timeSpent: string;
  originalEstimateSeconds: number;
  remainingEstimateSeconds: number;
  timeSpentSeconds: number;
};

type Project = {
  self: string;
  id: string;
  key: string;
  name: string;
  avatarUrls: AvatarUrls;
};

type AvatarUrls = {
  '24x24': string;
  '16x16': string;
  '32x32': string;
  '48x48': string;
};

type Epic = {
  id: number;
  self: string;
  name: string;
  summary: string;
  color: { key: string };
  done: boolean;
};

type Sprint = {
  id: number;
  self: string;
  state: string;
  name: string;
  startDate?: string;
  endDate?: string;
  goal?: string;
};

export interface SprintResponse {
  maxResults: number;
  startAt: number;
  isLast: boolean;
  values: Sprint;
}

type Comment = {
  self: string;
  id: string;
  author: User;
  body: string;
  updateAuthor: User;
  created: string;
  updated: string;
  visibility: Visibility;
};

type User = {
  self: string;
  name: string;
  displayName: string;
  active: boolean;
};

type Visibility = {
  type: string;
  value: string;
};

type ClosedSprint = {
  id: number;
  self: string;
  state: string;
  name: string;
  startDate: string;
  endDate: string;
  completeDate: string;
};

type Worklog = {
  self: string;
  author: User;
  updateAuthor: User;
  comment: string;
  visibility: Visibility;
  started: string;
  timeSpent: string;
  timeSpentSeconds: number;
  id: string;
};
