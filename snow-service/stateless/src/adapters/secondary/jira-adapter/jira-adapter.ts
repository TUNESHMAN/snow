import { config } from '@config';
import { AddOn } from 'atlassian-connect-express';
import * as atlassianJwt from 'atlassian-jwt';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';

const atlassianAuthorizationUrl = config.get('atlassianAuthorizationUrl');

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

const getOAuthOptions = async (
  sharedSecret: string,
  oauthClientId: string,
  userAccountId: string,
  instanceUrl: string,
): Promise<AxiosRequestConfig> => {
  const nowInSeconds = Math.floor(Date.now() / 1000);

  const jwtPayload = {
    iss: `urn:atlassian:connect:clientid:${oauthClientId}`,
    sub: `urn:atlassian:connect:useraccountid:${userAccountId}`,
    tnt: instanceUrl,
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
      scope: 'READ WRITE',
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
  req: Request,
  sharedSecret: string,
): Promise<AxiosRequestConfig> => {
  const nowInSeconds = Math.floor(Date.now() / 1000);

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

const axiosGet = async (instanceUrl: string, options: AxiosRequestConfig) => {
  const response: AxiosResponse = await axios.get(
    `${instanceUrl}/rest/agile/1.0/board/1`,
    options,
  );

  return response.data;
};

export const getWithConnectJWT = async <T>(
  req: Request,
  sharedSecret: string,
  instanceUrl: string,
): Promise<T> => {
  const options: AxiosRequestConfig = await getConnectOptions(
    req,
    sharedSecret,
  );

  return axiosGet(instanceUrl, options);
};

export const getWithOAuth = async <T>(
  sharedSecret: string,
  oauthClientId: string,
  userAccountId: string,
  instanceUrl: string,
): Promise<T> => {
  const options: AxiosRequestConfig = await getOAuthOptions(
    sharedSecret,
    oauthClientId,
    userAccountId,
    instanceUrl,
  );

  return axiosGet(instanceUrl, options);
};
