import { config } from '@config';
import { Client } from '@dto/client';
import { BaseCustomField } from '@dto/custom-field';
import { BoardsResponse, Epic, EpicsResponse, Issue, Sprint } from '@dto/jira';
import { SprintDataResponse, SprintInformation } from '@dto/sprint';
import { logger } from '@shared';
import { transformSprintData } from '@shared/mappers';
import { AddOn } from 'atlassian-connect-express';
import * as atlassianJwt from 'atlassian-jwt';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';
import { Stage } from 'types';
import { decryptField } from '../kms-adapter';

const atlassianAuthorizationUrl = config.get('atlassianAuthorizationUrl');
const stageName = config.get('stageName');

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

  const req = atlassianJwt.fromMethodAndUrl(method, path);
  const decryptedSharedSecret = await decryptField(sharedSecret);

  const tokenData = {
    iss: key,
    iat: nowInSeconds,
    exp: nowInSeconds + 240,
    qsh: atlassianJwt.createQueryStringHash(req),
  };

  const token = atlassianJwt.encodeSymmetric(tokenData, decryptedSharedSecret);

  return token;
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

export const axiosGet = async (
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

export const axiosPost = async (
  baseUrl: string,
  path: string,
  data: any,
  options: AxiosRequestConfig,
) => {
  const response: AxiosResponse = await axios.post(
    `${baseUrl}/${path}`,
    data,
    options,
  );
  return response.data;
};

export const axiosDelete = async (
  baseUrl: string,
  path: string,
  options: AxiosRequestConfig,
) => {
  const response: AxiosResponse = await axios.delete(
    `${baseUrl}/${path}`,
    options,
  );
  return response.data;
};

export const axiosPut = async (
  baseUrl: string,
  path: string,
  data: any,
  options: AxiosRequestConfig,
) => {
  const response: AxiosResponse = await axios.put(
    `${baseUrl}/${path}`,
    data,
    options,
  );

  return response.data;
};

const get = async <T>(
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
  boardId: number,
  sprintId: number,
  jiraUserId: string,
  customFields: number[],
): Promise<SprintDataResponse> => {
  try {
    const customFieldKeys = customFields.map(
      (field: number) => `customfield_${field}`,
    );
    const sprintResponse: Record<string, any> = await get(
      token,
      `rest/agile/1.0/board/${boardId}/sprint/${sprintId}/issue?fields=comment,summary,status,${customFieldKeys.join(',')}&jql=issuetype!=Epic`,
      client,
      0,
      jiraUserId,
    );
    return transformSprintData(sprintResponse, customFieldKeys);
  } catch (error) {
    logger.error(`error fetching sprints: ${error}`);
    throw error;
  }
};

export const getPreviousSprintIssues = async (
  token: string,
  client: Client,
  projectKey: string,
  jiraUserId: string,
  customFields: number[],
): Promise<SprintDataResponse> => {
  try {
    const boardId: number = await getBoardId(
      token,
      client,
      projectKey,
      jiraUserId,
    );
    const previousSprint: SprintInformation = await getPreviousSprint(
      token,
      client,
      boardId,
      jiraUserId,
    );

    return await getSprint(
      token,
      client,
      boardId,
      previousSprint?.id,
      jiraUserId,
      customFields,
    );
  } catch (error) {
    logger.error(`error fetching sprints: ${error}`);
    throw error;
  }
};

export const getBoardId = async (
  token: string,
  client: Client,
  projectKey: string,
  jiraUserId: string,
): Promise<number> => {
  try {
    const boardsResponse: BoardsResponse = await get(
      token,
      `rest/agile/1.0/board?projectKeyOrId=${projectKey}`,
      client,
      0,
      jiraUserId,
    );

    const boardId = boardsResponse.values[0]?.id;

    return boardId;
  } catch (error) {
    logger.error(`error fetching board id: ${error}`);
    throw error;
  }
};

export const getPreviousSprint = async (
  token: string,
  client: Client,
  boardId: number,
  jiraUserId: string,
): Promise<SprintInformation> => {
  try {
    const sprintsResponse: Record<string, any> = await get(
      token,
      `rest/agile/1.0/board/${boardId}/sprint`,
      client,
      0,
      jiraUserId,
    );
    const closedSprints = sprintsResponse.values.filter(
      (sprint: Sprint) => sprint.state === 'closed',
    );

    const previousSprint: SprintInformation =
      closedSprints[closedSprints.length - 1];

    return previousSprint;
  } catch (error) {
    logger.error(`error fetching previous sprint id: ${error}`);
    throw error;
  }
};

export const getEpics = async (
  token: string,
  client: Client,
  projectKey: string,
  jiraUserId: string,
): Promise<Epic[]> => {
  try {
    const boardId: number = await getBoardId(
      token,
      client,
      projectKey,
      jiraUserId,
    );
    const epicsResponse: EpicsResponse = await get(
      token,
      `rest/agile/1.0/board/${boardId}/epic`,
      client,
      0,
      jiraUserId,
    );
    const epics: Epic[] = [];
    for (const epic of epicsResponse.values) {
      const issue = await getIssue(token, client, epic.id, jiraUserId);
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
  issueId: number,
  jiraUserId: string,
): Promise<Issue> => {
  try {
    const issueResponse: Issue = await get(
      token,
      `rest/agile/1.0/issue/${issueId}?fields=comment`,
      client,
      0,
      jiraUserId,
    );

    return issueResponse;
  } catch (error) {
    logger.error(`error fetching issue: ${error}`);
    throw error;
  }
};

export const getPreviousSprintGoal = async (
  token: string,
  client: Client,
  projectKey: string,
  jiraUserId: string,
): Promise<string> => {
  try {
    const boardId: number = await getBoardId(
      token,
      client,
      projectKey,
      jiraUserId,
    );
    const previousSprint: SprintInformation = await getPreviousSprint(
      token,
      client,
      boardId,
      jiraUserId,
    );

    return previousSprint.goal ?? '';
  } catch (error) {
    logger.error(`error fetching sprints: ${error}`);
    throw error;
  }
};

export const createCustomFieldAndOptions = async (
  createdClientRecord: Client,
  customField: BaseCustomField,
  client: Client,
) => {
  const fieldId = await createCustomField(createdClientRecord, customField);

  if (customField.values) {
    return await createCustomFieldOptions(
      fieldId,
      createdClientRecord,
      client,
      customField,
    );
  }
  return fieldId;
};

const createCustomField = async (
  createdClientRecord: Client,
  customField: BaseCustomField,
) => {
  const connectTokenCreate = await getConnectToken(
    'POST',
    'rest/api/3/field',
    createdClientRecord,
  );

  const options = {
    headers: {
      Authorization: `JWT ${connectTokenCreate}`,
    },
  };

  let fieldName = customField.name;

  if (Stage.prod !== stageName) {
    fieldName = `${stageName}-${customField.name}`;
  }

  const response = await axiosPost(
    createdClientRecord.baseUrl,
    'rest/api/3/field',
    {
      name: fieldName,
      type: customField.fieldType,
    },
    options,
  );

  return response.id;
};
const createCustomFieldOptions = async (
  fieldId: any,
  createdClientRecord: Client,
  client: Client,
  customField: BaseCustomField,
) => {
  const contextId = await getCustomFieldContext(fieldId, createdClientRecord);

  const connectTokenUpdate = await getConnectToken(
    'POST',
    `rest/api/3/field/${fieldId}/context/${contextId}/option`,
    client,
  );

  const optionsPost = {
    headers: {
      Authorization: `JWT ${connectTokenUpdate}`,
    },
  };
  const values = customField.values?.map((value) => ({ value }));

  await axiosPost(
    client.baseUrl,
    `rest/api/3/field/${fieldId}/context/${contextId}/option`,
    {
      options: values,
    },
    optionsPost,
  );

  return fieldId;
};

const getCustomFieldContext = async (
  fieldId: any,
  createdClientRecord: Client,
) => {
  const connectTokenGet = await getConnectToken(
    'GET',
    `rest/api/3/field/${fieldId}/contexts`,
    createdClientRecord,
  );
  const optionsGet = {
    headers: {
      Authorization: `JWT ${connectTokenGet}`,
    },
  };
  const contextResponse = await axiosGet(
    createdClientRecord.baseUrl,
    `rest/api/3/field/${fieldId}/contexts`,
    optionsGet,
  );
  const contextId = contextResponse.values[0].id;

  return contextId;
};

export const deleteCustomField = async (fieldId: string, client: Client) => {
  const connectTokenDelete = await getConnectToken(
    'DELETE',
    `rest/api/3/field/customfield_${fieldId}`,
    client,
  );
  const optionsDelete = {
    headers: {
      Authorization: `JWT ${connectTokenDelete}`,
    },
  };
  await axiosDelete(
    client.baseUrl,
    `rest/api/3/field/customfield_${fieldId}`,
    optionsDelete,
  );
};
