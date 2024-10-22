import {
  BoardsResponse,
  getWithConnect,
} from '@adapters/secondary/jira-adapter';
import { AddOn } from 'atlassian-connect-express';
import { Request } from 'express';

export const getAllBoards = (
  req: Request,
  addon: AddOn,
): Promise<BoardsResponse> => {
  const boardResponse: Promise<BoardsResponse> = getWithConnect(
    req,
    '/rest/agile/1.0/board',
    addon,
  );

  return boardResponse;
};
