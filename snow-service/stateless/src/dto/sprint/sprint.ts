// TODO: Need to add the sprint request object as well
export type SprintDataResponse = {
  sprintInformation: SprintInformation;
  sprintIssues: SprintIssue[];
  epicData: SprintIssue[];
};

type SprintInformation = {
  id: number;
  self: string;
  state: string;
  name: string;
  startDate: string;
  endDate: string;
  createdDate: string;
  originBoardId: number;
  sprintGoal: string;
};

export type SprintIssue = {
  id: string;
  self: string;
  key: string;
  fields: SprintIssueFields;
};

export type SprintIssueFields = {
  statuscategorychangedate: string;
  issuetype: IssueType;
  timespent: number | null;
  parent?: ParentIssue;
  project: Project;
  created: string;
  epic: any; // Could be a different type if populated
  priority: Priority;
  assignee: Assignee;
  updated: string;
  status: Status;
  flagged: boolean;
  summary: string;
  subtasks: any[]; // Define further if subtasks have a specific structure
  comment: CommentSection;
};

type IssueType = {
  self: string;
  id: string;
  description: string;
  name: string;
  subtask: boolean;
  entityId: string;
  hierarchyLevel: number;
};

type ParentIssue = {
  id: string;
  key: string;
  self: string;
  fields: ParentIssueFields;
};

type ParentIssueFields = {
  summary: string;
  status: Status;
  priority: Priority;
  issuetype: IssueType;
};

type Project = {
  self: string;
  id: string;
  key: string;
  name: string;
  projectTypeKey: string;
  simplified: boolean;
};

type Priority = {
  self: string;
  name: string;
  id: string;
};

type Assignee = {
  self: string;
  displayName: string;
  active: boolean;
  timeZone: string;
  accountType: string;
};

type Status = {
  self: string;
  description: string;
  iconUrl: string;
  name: string;
  id: string;
  statusCategory: StatusCategory;
};

type StatusCategory = {
  self: string;
  id: number;
  key: string;
  colorName: string;
  name: string;
};

type CommentSection = {
  comments: IssueComment[];
  self: string;
  maxResults: number;
  total: number;
  startAt: number;
};

export type IssueComment = {
  self: string;
  id: string;
  author: User;
  body: string;
  updateAuthor: User;
  created: string;
  updated: string;
  jsdPublic: boolean;
};

type User = {
  self: string;
  accountId: string;
  displayName: string;
  active: boolean;
  timeZone: string;
  accountType: string;
};
