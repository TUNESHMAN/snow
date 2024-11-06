import { config } from '@config';
import { Client } from '@dto/client';
import { BoardsResponse, Issue, IssueResponse } from '@dto/jira';
import { Report } from '@dto/report';
import { transformSprintData } from '@shared/mappers';
import { AddOn } from 'atlassian-connect-express';
import * as atlassianJwt from 'atlassian-jwt';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';

const atlassianAuthorizationUrl = config.get('atlassianAuthorizationUrl');

const getOAuthOptions = async (
  { sharedSecret, oauthClientId, baseUrl }: Client,
  userAccountId: string,
): Promise<AxiosRequestConfig> => {
  const nowInSeconds = Math.floor(Date.now() / 1000);

  const jwtPayload = {
    iss: `urn:atlassian:connect:clientid:${oauthClientId}`,
    sub: `urn:atlassian:connect:useraccountid:${userAccountId}`,
    tnt: baseUrl,
    aud: atlassianAuthorizationUrl,
    iat: nowInSeconds,
    exp: nowInSeconds + 120,
  };

  const assertion = jwt.sign(jwtPayload, sharedSecret);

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

  const options: AxiosRequestConfig = {
    headers: {
      Authorization: `Bearer ${response.data.access_token}`,
      Accept: 'application/json',
    },
  };

  return options;
};

const getConnectOptions = async (
  method: string,
  path: string,
  { sharedSecret }: Client,
): Promise<AxiosRequestConfig> => {
  const nowInSeconds = Math.floor(Date.now() / 1000);

  const req = atlassianJwt.fromMethodAndUrl(method, +'/' + path);

  const tokenData = {
    iss: 'SNOW-develop',
    iat: nowInSeconds,
    exp: nowInSeconds + 120,
    qsh: atlassianJwt.createQueryStringHash(req),
  };

  const token = atlassianJwt.encodeSymmetric(tokenData, sharedSecret);

  const options: AxiosRequestConfig = {
    headers: {
      Authorization: `JWT ${token}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  };

  return options;
};

export const getWithConnect = <T>(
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

export const get = async <T>(
  path: string,
  client: Client,
  startAt: number,
  userAccountId?: string,
): Promise<T> => {
  let options: AxiosRequestConfig;
  if (path.includes('rest/agile') && userAccountId) {
    options = await getOAuthOptions(client, userAccountId);
  } else {
    options = await getConnectOptions('GET', path, client);
  }
  options.params = {
    startAt,
  };

  return axiosGet(client.baseUrl, path, options);
};

export const getAllBoards = async (
  req: any,
  addon: AddOn,
): Promise<BoardsResponse> => {
  const boardResponse: BoardsResponse = await getWithConnect(
    req,
    '/rest/agile/1.0/board',
    addon,
  );

  return boardResponse;
};

export const getIssues = async (
  client: Client,
  report: Report,
): Promise<Issue[]> => {
  let startAt = 0,
    maxResults = 0,
    count = 0;
  const values: any = {
    None: 0,
    Low: 0,
    Med: 0,
    High: 0,
  };
  let issues: Issue[] = [];

  do {
    const issueResponse: IssueResponse = await get(
      'rest/agile/1.0/board/1/issue',
      client,
      startAt,
      report.userId,
    );
    issues = [...issues, ...issueResponse.issues];

    startAt += issueResponse.maxResults;
    maxResults = issueResponse.maxResults;
    count++;
  } while (startAt < maxResults && count < 3);

  return issues;
};

export const getIssueRisks = async (
  client: Client,
  report: Report,
): Promise<Record<string, any>> => {
  // TODO in the future this will come from a DynamoDB lookup on custom fields
  const values: Record<string, any> = {
    None: 0,
    Low: 0,
    Med: 0,
    High: 0,
  };

  const issues = await getIssues(client, report);

  issues.forEach((issue: Issue) => {
    if (issue.fields['customfield_10044']) {
      issue.fields['customfield_10044'].forEach((cf: any) => {
        values[cf.value]++;
      });
    } else {
      values.None++;
    }
  });

  return values;
};

export const getSprint = async (
  req: any,
  addon: AddOn,
  boardId?: number, // TODO: should be dynamic, either via API call or via FE ??
  sprintId?: number, // TODO: should be dynamic, either via API call or via FE ??
): Promise<any> => {
  try {
    const sprintResponse = await getWithConnect(
      req,
      '/rest/agile/1.0/board/1/sprint/1/issue',
      addon,
    );

    return transformSprintData(sprintResponse);
  } catch (error) {
    console.error('Error fetching sprints:', error);
    throw error;
  }
};
