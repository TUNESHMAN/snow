import { config } from '@config';
import { Client } from '@dto/client';
import { BoardsResponse, Epic, EpicsResponse, Issue, Sprint } from '@dto/jira';
import { Report } from '@dto/report';
import { SprintDataResponse } from '@dto/sprint';
import { logger } from '@shared';
import { transformSprintData } from '@shared/mappers';
import { AddOn } from 'atlassian-connect-express';
import * as atlassianJwt from 'atlassian-jwt';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';
import { decryptField } from '../kms-adapter';

const atlassianAuthorizationUrl = config.get('atlassianAuthorizationUrl');

export const getOAuthToken = async (
  { sharedSecret, oauthClientId, baseUrl }: Client,
  userAccountId: string,
): Promise<string> => {
  const nowInSeconds = Math.floor(Date.now() / 1000);

  const decryptedOauthClientId = await decryptField(oauthClientId);
  const decryptedSharedSecret = await decryptField(sharedSecret);

  const jwtPayload = {
    iss: `urn:atlassian:connect:clientid:${decryptedOauthClientId}`,
    sub: `urn:atlassian:connect:useraccountid:${userAccountId}`,
    tnt: baseUrl,
    aud: atlassianAuthorizationUrl,
    iat: nowInSeconds,
    exp: nowInSeconds + 120,
  };
  const assertion = jwt.sign(jwtPayload, decryptedSharedSecret);

  const response = await axios.post(
    `${atlassianAuthorizationUrl}/oauth2/token`,
    new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: assertion,
      scope: 'READ',
    }),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    },
  );

  return response.data.access_token;
};

export const getConnectToken = async (
  method: string,
  path: string,
  { sharedSecret, key }: Client,
): Promise<string> => {
  const nowInSeconds = Math.floor(Date.now() / 1000);

  const req = atlassianJwt.fromMethodAndUrl(method, +'/' + path);
  const decryptedSharedSecret = await decryptField(sharedSecret);

  const tokenData = {
    iss: key,
    iat: nowInSeconds,
    exp: nowInSeconds + 120,
    qsh: atlassianJwt.createQueryStringHash(req),
  };

  const token = atlassianJwt.encodeSymmetric(tokenData, decryptedSharedSecret);

  return token;
};

export const getWithConnect = <T> (
  req: Request,
  endpoint: string,
  addon: AddOn,
): Promise<T> => {
  const httpClient = addon.httpClient(req);
  return new Promise((resolve, reject) => {
    httpClient.get(endpoint, (err: any, resp: Response, data: any) => {
      data = JSON.parse(data);

      resolve(data);
    });
  });
};

const axiosGet = async (
  baseUrl: string,
  path: string,
  options: AxiosRequestConfig,
) => {
  const response: AxiosResponse = await axios.get(
    `${baseUrl}/${path}`,
    options,
  );

  return response.data;
};

const get = async <T> (
  token: string,
  path: string,
  client: Client,
  startAt: number,
  userAccountId?: string,
): Promise<T> => {
  let options: AxiosRequestConfig;
  if (path.includes('rest/agile') && userAccountId) {
    options = {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    };
  } else {
    options = {
      headers: {
        Authorization: `JWT ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    };
  }
  options.params = {
    startAt,
  };

  return axiosGet(client.baseUrl, path, options);
};

export const getAllBoards = async (
  req: Request,
  addon: AddOn,
): Promise<BoardsResponse> => {
  const boardResponse: BoardsResponse = await getWithConnect(
    req,
    '/rest/agile/1.0/board',
    addon,
  );

  return boardResponse;
};

export const getSprint = async (
  token: string,
  client: Client,
  report: Report,
  boardId: number,
  sprintId: number,
): Promise<SprintDataResponse> => {
  try {
    const sprintResponse: Record<string, any> = await get(
      token,
      `/rest/agile/1.0/board/${boardId}/sprint/${sprintId}/issue?fields=comment,summary,status`,
      client,
      0,
      report.userId,
    );

    return transformSprintData(sprintResponse);
  } catch (error) {
    logger.error(`error fetching sprints: ${error}`);
    throw error;
  }
};

export const getPreviousSprintIssues = async (
  token: string,
  client: Client,
  report: Report,
  projectKey: string,
): Promise<SprintDataResponse> => {
  try {
    const boardId = await getBoardId(token, client, report, projectKey);
    const previousSprintId = await getPreviousSprintId(
      token,
      client,
      report,
      boardId,
    );

    return await getSprint(token, client, report, boardId, previousSprintId);
  } catch (error) {
    logger.error(`error fetching sprints: ${error}`);
    throw error;
  }
};

export const getBoardId = async (
  token: string,
  client: Client,
  report: Report,
  projectKey: string,
): Promise<number> => {
  try {
    const boardsResponse: BoardsResponse = await get(
      token,
      `/rest/agile/1.0/board?projectKeyOrId=${projectKey}`,
      client,
      0,
      report.userId,
    );

    const boardId = boardsResponse.values[0].id;

    return boardId;
  } catch (error) {
    logger.error(`error fetching board id: ${error}`);
    throw error;
  }
};

export const getPreviousSprintId = async (
  token: string,
  client: Client,
  report: Report,
  boardId: number,
): Promise<number> => {
  try {
    const sprintsResponse: Record<string, any> = await get(
      token,
      `/rest/agile/1.0/board/${boardId}/sprint`,
      client,
      0,
      report.userId,
    );
    const closedSprints = sprintsResponse.values.filter(
      (sprint: Sprint) => sprint.state === 'closed',
    );

    const previousSprint = closedSprints[closedSprints.length - 1];

    return previousSprint?.id ?? 0;
  } catch (error) {
    logger.error(`error fetching previous sprint id: ${error}`);
    throw error;
  }
};

export const getEpics = async (
  token: string,
  client: Client,
  report: Report,
  projectKey: string,
): Promise<Epic[]> => {
  try {
    const boardId = await getBoardId(token, client, report, projectKey);
    const epicsResponse: EpicsResponse = await get(
      token,
      `/rest/agile/1.0/board/${boardId}/epic`,
      client,
      0,
      report.userId,
    );
    const epics: Epic[] = [];
    for (const epic of epicsResponse.values) {
      const issue = await getIssue(token, client, report, epic.id);
      const updatedEpic = { ...epic, comment: issue.fields.comment };
      epics.push(updatedEpic);
    }

    return epics;
  } catch (error) {
    logger.error(`error fetching epics: ${error}`);
    throw error;
  }
};

export const getIssue = async (
  token: string,
  client: Client,
  report: Report,
  issueId: number,
): Promise<Issue> => {
  try {
    const issueResponse: Issue = await get(
      token,
      `/rest/agile/1.0/issue/${issueId}?fields=comment`,
      client,
      0,
      report.userId,
    );

    return issueResponse;
  } catch (error) {
    logger.error(`error fetching issue: ${error}`);
    throw error;
  }
};
