import { config } from '@config';
import { Report } from '@dto/report';
import { RoleType } from '@dto/role-type';
import { User } from '@dto/user';
import { ForbiddenError } from '@errors/forbidden-error';
import { ValidationError } from '@errors/validation-error';
import { logger, serviceErrorHandler } from '@shared';
import { createReport } from '@use-cases/create-report';
import { createRole } from '@use-cases/create-role';
import { createUser } from '@use-cases/create-user';
import { deleteReport } from '@use-cases/delete-report';
import { deleteRole } from '@use-cases/delete-role';
import { deleteUser } from '@use-cases/delete-user';
import { getCommunicationPreferences } from '@use-cases/get-communication-preferences';
import { getReport } from '@use-cases/get-report';
import { listReports } from '@use-cases/list-reports';
import { listRoles } from '@use-cases/list-roles';
import { listUsers } from '@use-cases/list-users';
import { updateReport } from '@use-cases/update-report';
import { updateUser } from '@use-cases/update-user';
import { AddOn } from 'atlassian-connect-express';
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

  // used for the healthcheck
  app.get('/health', async (req: JiraRequest, res: Response) => {
    console.log(`healthcheck`);
    res.send('healthy service');
  });

  app.get(
    '/reports',
    addon.authenticate(),
    (req: JiraRequest, res: Response) => {
      res.render('reports.hbs', {
        title: 'Reports',
        reportsActive: true,
      });
    },
  );

  app.get(
    '/recipients',
    addon.authenticate(),
    (req: JiraRequest, res: Response) => {
      res.render('recipients.hbs', {
        title: 'Recipients',
        recipientsActive: true,
      });
    },
  );

  app.get('/roles', addon.authenticate(), (req: JiraRequest, res: Response) => {
    res.render('roles.hbs', {
      title: 'Roles',
      rolesActive: true,
    });
  });

  app.get(
    '/reports/create',
    addon.authenticate(),
    (req: JiraRequest, res: Response) => {
      res.render('report.hbs');
    },
  );

  app.get('/roles', addon.authenticate(), (req: JiraRequest, res: Response) => {
    res.render('roles.hbs');
  });

  app.post(
    '/v1/clients/:clientId/reports',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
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

        res.send(report);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/reports',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const reports: Report[] = await listReports(clientId);

        res.send(reports);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/reports/:reportId',
    addTokenCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId, reportId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        if (!reportId) {
          throw new ValidationError('Report ID is required');
        }

        const report: Report = await getReport(clientId, reportId);

        res.status(200).send(report);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.patch(
    '/v1/clients/:clientId/reports/:reportId',
    addTokenCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body) {
          throw new ValidationError('Invalid payload');
        }

        const { clientId, reportId } = req.params;

        if (!reportId) {
          throw new ValidationError('Report ID is required');
        }

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const updatedReport = await updateReport(clientId, reportId, req.body);

        res.status(200).send(updatedReport);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.delete(
    '/v1/clients/:clientId/reports/:reportId',
    addTokenCheck(addon, developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId, reportId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        if (!reportId) {
          throw new ValidationError('Report ID is required');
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

        res.status(201).send(role);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/roles',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const roles: RoleType[] = await listRoles(clientId);

        res.status(200).send(roles);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.delete(
    '/v1/clients/:clientId/roles/:roleId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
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
    async (req: JiraRequest, res: Response) => {
      try {
        const { clientId } = req.params;

        if (!clientId) {
          throw new ValidationError('Missing clientId');
        }

        const users: User[] = await listUsers(clientId);

        res.status(200).send(users);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.post(
    '/v1/clients/:clientId/users',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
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

        res.status(201).send(user);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.delete(
    '/v1/clients/:clientId/users/:userId',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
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

        res.status(200).send(updatedUser);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/communication-preferences',
    addTokenCheck(addon, developmentMode),
    validateClientId(developmentMode),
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
}
