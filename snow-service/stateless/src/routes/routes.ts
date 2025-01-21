import { getById } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Client, ClientResult, PatchClient } from '@dto/client';
import { Report, ReportResult } from '@dto/report';
import { RoleType, RoleTypeResult } from '@dto/role-type';
import { User, UserResult } from '@dto/user';
import { ForbiddenError } from '@errors/forbidden-error';
import { ValidationError } from '@errors/validation-error';
import { logger, serviceErrorHandler } from '@shared';
import { createReport } from '@use-cases/create-report';
import { createRole } from '@use-cases/create-role';
import { createUser } from '@use-cases/create-user';
import { deleteClientInstall } from '@use-cases/delete-client-install';
import { deleteReport } from '@use-cases/delete-report';
import { deleteRole } from '@use-cases/delete-role';
import { deleteUser } from '@use-cases/delete-user';
import { getCommunicationPreferences } from '@use-cases/get-communication-preferences';
import { getReport } from '@use-cases/get-report';
import { listReports } from '@use-cases/list-reports';
import { listRoles } from '@use-cases/list-roles';
import { listUsers } from '@use-cases/list-users';
import { updateClient } from '@use-cases/update-client';
import { updateReport } from '@use-cases/update-report';
import { updateRole } from '@use-cases/update-role';
import { updateUser } from '@use-cases/update-user';
import AddOnFactory, { AddOn } from 'atlassian-connect-express';
import {
  Express,
  NextFunction,
  Request,
  RequestHandler,
  Response,
} from 'express';
import * as fs from 'fs';
import path from 'path';

interface JiraRequest extends Request {
  context?: {
    userAccountId: string;
    clientKey: string;
  };
}

const lambdaTaskRoot = config.get('lambdaTaskRoot');
const developmentMode = config.get('developmentMode');
const serviceTableName = config.get('serviceTableName');

function userIsJiraAdmin(
  httpClient: AddOnFactory.HostClient,
  userAccountId: any,
) {
  return new Promise((resolve, reject) =>
    httpClient.post(
      {
        url: '/rest/api/3/permissions/check',
        headers: {
          'X-Atlassian-Token': 'nocheck',
        },
        anonymous: !userAccountId,
        json: {
          globalPermissions: ['ADMINISTER'],
          accountId: userAccountId,
        },
      },
      function (err: any, _: any, body: Record<string, any>) {
        if (err) {
          logger.error(err);
          reject(err);
          return;
        }

        if (body.hasOwnProperty('errors')) {
          logger.error(`error: ${JSON.stringify(body.errors)}`);
          reject(body.errors);
          return;
        }
        const isAdmin = body.globalPermissions.indexOf('ADMINISTER') !== -1;
        if (!isAdmin) {
          logger.debug(`Unauthorized: ${userAccountId} is not a Jira admin`);
          reject();
          return;
        } else {
          resolve(isAdmin);
          return;
        }
      },
    ),
  );
}

function validateApiSoftwareKey(devMode: boolean): RequestHandler {
  return async (req: JiraRequest, res: Response, next: NextFunction) => {
    const { clientId } = req.params;

    if (!clientId) {
      return next(new ForbiddenError('Missing clientId'));
    }

    logger.debug(`ClientId for validateApiSoftwareKey: ${clientId}`);

    if (devMode) {
      logger.debug(`Development mode: no software key check`);
      return next();
    }

    try {
      const clientRecord = await getById<Client>(
        { pk: `CLIENT#${clientId}`, sk: '#CLIENT' },
        serviceTableName,
      );

      if (clientRecord.activated === false) {
        return next(
          new ForbiddenError('Software key not validated for API request'),
        );
      }

      logger.debug(
        `Client found: ${JSON.stringify(clientRecord)} and valid software key`,
      );
      next();
    } catch (error) {
      next(error);
    }
  };
}

function validateClientSoftwareKey(
  devMode: boolean,
  clientId: string | undefined,
): RequestHandler {
  return async (req: JiraRequest, res: Response, next: NextFunction) => {
    if (!clientId) {
      return next(new ForbiddenError('Missing clientId'));
    }

    if (devMode) {
      logger.debug(`Development mode: no software key check`);
      return next();
    }

    logger.debug(`ClientId for validateClientSoftwareKey: ${clientId}`);

    try {
      const clientRecord = await getById<Client>(
        { pk: `CLIENT#${clientId}`, sk: '#CLIENT' },
        serviceTableName,
      );

      if (clientRecord.activated === false) {
        logger.debug(
          `Client: ${JSON.stringify(clientRecord)} software not validated for client`,
        );
        return res.redirect('/validate-software');
      }

      logger.debug(
        `Client found: ${JSON.stringify(clientRecord)} and valid software key`,
      );
      next();
    } catch (error) {
      next(error);
    }
  };
}

function addTokenCheck(addon: AddOn, devMode: boolean = false): RequestHandler {
  if (!devMode) {
    return addon.checkValidToken();
  }

  logger.debug(`Development mode: no token check`);
  return (req, res, next) => next();
}

function validateClientId(devMode: boolean): RequestHandler {
  return (req: JiraRequest, res: Response, next: NextFunction) => {
    const { clientId } = req.params;

    if (devMode) {
      logger.debug(`Development mode: no clientId check`);

      req.context = {
        ...(req.context || {}),
        clientKey: clientId,
      } as typeof req.context;
    } else {
      const { clientKey } = req.context || {};

      if (!clientKey) {
        return next(new ForbiddenError('Missing clientKey in request context'));
      }

      if (clientId !== clientKey) {
        return next(new ForbiddenError('clientId does not match clientKey'));
      }
    }

    next();
  };
}

function adminCheck(addon: AddOn, devMode: boolean): RequestHandler {
  return async (req: JiraRequest, res: Response, next: NextFunction) => {
    if (!devMode) {
      const userId = req.context?.userAccountId;

      await userIsJiraAdmin(addon.httpClient(req), userId).catch(() => {
        return next(
          new ForbiddenError('Unauthorised: you must be a Jira Admin'),
        );
      });
    }

    next();
  };
}

async function clientAdminCheck(addon: AddOn, req: JiraRequest, res: Response) {
  const userId = req.context?.userAccountId;

  await userIsJiraAdmin(addon.httpClient(req), userId).catch(() => {
    res.render('unauthorized.hbs', {
      message: 'You must be a Jira admin',
    });
  });
}

export default function routes(app: Express, addon: AddOn) {
  // Redirect root path to /atlassian-connect.json,
  // which will be served by atlassian-connect-express.
  app.get('/', (req: JiraRequest, res: Response) => {
    res.redirect('/atlassian-connect.json');
  });

  app.get('/atlassian-connect.json', (req: JiraRequest, res: Response) => {
    const atlassianConnectSrc = fs
      .readFileSync(path.resolve(lambdaTaskRoot, 'atlassian-connect.json'))
      .toString();

    res.set('Content-Type', 'application/json');
    res.send(atlassianConnectSrc);
  });

  app.post(
    '/uninstalled',
    addon.authenticateInstall(),
    async (req: JiraRequest, res: Response) => {
      await deleteClientInstall(req.context?.clientKey as string);

      res.send(204);
    },
  );

  // used for the healthcheck
  app.get('/health', async (req: JiraRequest, res: Response) => {
    logger.debug(`healthcheck`);
    res.send('healthy service');
  });

  app.get(
    '/reports',
    addon.authenticate(),
    (req: JiraRequest, res: Response, next: NextFunction) => {
      validateClientSoftwareKey(developmentMode, req.context?.clientKey)(
        req,
        res,
        next,
      );
    },

    async (req: JiraRequest, res: Response) => {
      await clientAdminCheck(addon, req, res);

      res.render('reports.hbs', {
        title: 'Reports',
        reportsActive: true,
      });
    },
  );

  app.get(
    '/recipients',
    addon.authenticate(),
    (req: JiraRequest, res: Response, next: NextFunction) => {
      validateClientSoftwareKey(developmentMode, req.context?.clientKey)(
        req,
        res,
        next,
      );
    },
    async (req: JiraRequest, res: Response) => {
      await clientAdminCheck(addon, req, res);

      res.render('recipients.hbs', {
        title: 'Recipients',
        recipientsActive: true,
      });
    },
  );

  app.get('/validate-software', (req: JiraRequest, res: Response) => {
    res.render('validate-software.hbs', {
      title: 'Software License',
      validateSoftwareActive: true,
    });
  });

  app.get(
    '/roles',
    addon.authenticate(),
    (req: JiraRequest, res: Response, next: NextFunction) => {
      validateClientSoftwareKey(developmentMode, req.context?.clientKey)(
        req,
        res,
        next,
      );
    },
    async (req: JiraRequest, res: Response) => {
      await clientAdminCheck(addon, req, res);

      res.render('roles.hbs', {
        title: 'Roles',
        rolesActive: true,
      });
    },
  );

  app.get(
    '/reports/create',
    addon.authenticate(),
    adminCheck(addon, developmentMode),
    (req: JiraRequest, res: Response, next: NextFunction) => {
      validateClientSoftwareKey(developmentMode, req.context?.clientKey)(
        req,
        res,
        next,
      );
    },
    (req: JiraRequest, res: Response) => {
      res.render('report.hbs');
    },
  );

  app.post(
    '/v1/clients/:clientId/reports',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body) {
          throw new ValidationError('invalid payload');
        }
        const newReport = req.body;

        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const report: Report = await createReport(newReport, clientId);

        const result: ReportResult = {
          id: report.id,
          clientId: report.clientId,
          created: report.created,
          updated: report.updated,
          emailSubject: report.emailSubject,
          projectIds: report.projectIds,
          reminderDate: report.reminderDate,
          reminderDateCron: report.reminderDateCron,
          roleTypeId: report.roleTypeId,
          userId: report.userId,
        };

        res.send(result);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/reports',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const reports: Report[] = await listReports(clientId);

        const results: ReportResult[] = reports.map((report: Report) => {
          return {
            id: report.id,
            clientId: report.clientId,
            created: report.created,
            updated: report.updated,
            emailSubject: report.emailSubject,
            projectIds: report.projectIds,
            reminderDate: report.reminderDate,
            reminderDateCron: report.reminderDateCron,
            roleTypeId: report.roleTypeId,
            userId: report.userId,
          };
        });

        res.send(results);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/reports/:reportId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId, reportId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        if (!reportId) {
          throw new ValidationError('Missing reportId');
        }

        const report: Report = await getReport(clientId, reportId);

        const result: ReportResult = {
          id: report.id,
          clientId: report.clientId,
          created: report.created,
          updated: report.updated,
          emailSubject: report.emailSubject,
          projectIds: report.projectIds,
          reminderDate: report.reminderDate,
          reminderDateCron: report.reminderDateCron,
          roleTypeId: report.roleTypeId,
          userId: report.userId,
        };

        res.status(200).send(result);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.patch(
    '/v1/clients/:clientId/reports/:reportId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body) {
          throw new ValidationError('Invalid payload');
        }

        const { clientId, reportId } = req.params;

        if (!reportId) {
          throw new ValidationError('Missing reportId');
        }

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const updatedReport = await updateReport(clientId, reportId, req.body);

        const result: ReportResult = {
          id: updatedReport.id,
          clientId: updatedReport.clientId,
          created: updatedReport.created,
          updated: updatedReport.updated,
          emailSubject: updatedReport.emailSubject,
          projectIds: updatedReport.projectIds,
          reminderDate: updatedReport.reminderDate,
          reminderDateCron: updatedReport.reminderDateCron,
          roleTypeId: updatedReport.roleTypeId,
          userId: updatedReport.userId,
        };

        res.status(200).send(result);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.delete(
    '/v1/clients/:clientId/reports/:reportId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId, reportId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        if (!reportId) {
          throw new ValidationError('Missing reportId');
        }

        await deleteReport(clientId, reportId);

        res.status(204).send('Report deleted');
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.post(
    '/v1/clients/:clientId/roles',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body) {
          throw new ValidationError('Invalid payload');
        }

        const newRole = req.body;
        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const role: RoleType = await createRole(newRole, clientId);

        const result: RoleTypeResult = {
          id: role.id,
          clientId: role.clientId,
          content: role.content,
          created: role.created,
          updated: role.updated,
          name: role.name,
        };

        res.status(201).send(result);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.patch(
    '/v1/clients/:clientId/roles/:roleId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body) {
          throw new ValidationError('Invalid payload');
        }

        const { clientId, roleId } = req.params;

        if (!roleId) {
          throw new ValidationError('Missing roleId');
        }

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const updatedRole = await updateRole(clientId, roleId, req.body);

        const result: RoleTypeResult = {
          id: updatedRole.id,
          name: updatedRole.name,
          content: updatedRole.content,
          clientId: updatedRole.clientId,
          created: updatedRole.created,
          updated: updatedRole.updated,
        };

        res.status(200).send(result);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/roles',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const roles: RoleType[] = await listRoles(clientId);

        const results: RoleTypeResult[] = roles.map((role) => {
          return {
            id: role.id,
            clientId: role.clientId,
            content: role.content,
            created: role.created,
            updated: role.updated,
            name: role.name,
          };
        });

        res.status(200).send(results);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.delete(
    '/v1/clients/:clientId/roles/:roleId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { roleId } = req.params;

        if (!roleId) {
          throw new ValidationError('Missing roleId');
        }

        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        await deleteRole(clientId, roleId);

        res.status(204).send('Role deleted');
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/users',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const users: User[] = await listUsers(clientId);

        const results: UserResult[] = users.map((user: User) => {
          return {
            id: user.id,
            clientId: user.clientId,
            communicationPreferences: user.communicationPreferences,
            created: user.created,
            updated: user.updated,
            email: user.email,
            firstName: user.firstName,
            jiraUserId: user.jiraUserId,
            surname: user.surname,
          };
        });

        res.status(200).send(results);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.post(
    '/v1/clients/:clientId/users',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body) {
          throw new ValidationError('invalid payload');
        }

        const newUser = req.body;

        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const user: User = await createUser(newUser, clientId);

        const result: UserResult = {
          id: user.id,
          clientId: user.clientId,
          communicationPreferences: user.communicationPreferences,
          created: user.created,
          updated: user.updated,
          email: user.email,
          firstName: user.firstName,
          jiraUserId: user.jiraUserId,
          surname: user.surname,
        };

        res.status(201).send(result);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.delete(
    '/v1/clients/:clientId/users/:userId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { userId } = req.params;
        if (!userId) {
          throw new ValidationError('Missing userId');
        }

        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        await deleteUser(clientId, userId);

        res.status(204).send('User deleted');
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.patch(
    '/v1/clients/:clientId/users/:userId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body) {
          throw new ValidationError('Invalid payload');
        }

        const { clientId, userId } = req.params;

        const userUpdate = req.body;

        if (!userId) {
          throw new ValidationError('Missing userId');
        }

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const updatedUser = await updateUser(clientId, userId, userUpdate);

        const result: UserResult = {
          id: updatedUser.id,
          clientId: updatedUser.clientId,
          communicationPreferences: updatedUser.communicationPreferences,
          created: updatedUser.created,
          updated: updatedUser.updated,
          email: updatedUser.email,
          firstName: updatedUser.firstName,
          jiraUserId: updatedUser.jiraUserId,
          surname: updatedUser.surname,
        };

        res.status(200).send(result);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/communication-preferences',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    validateApiSoftwareKey(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const preferences: string[] = getCommunicationPreferences(clientId);

        res.send(preferences);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.patch(
    '/v1/clients/:clientId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    adminCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body) {
          throw new ValidationError('Invalid payload');
        }

        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const updatedClient = req.body as PatchClient;

        const updated = await updateClient(clientId, updatedClient);

        const result: ClientResult = {
          id: updated.id,
          created: updated.created,
          updated: updated.updated,
          activated: updated.activated,
          baseUrl: updated.baseUrl,
        };

        res.status(200).send(result);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );
}
