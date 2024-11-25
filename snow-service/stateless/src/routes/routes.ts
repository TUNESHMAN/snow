import { config } from '@config';
import { RoleType } from '@dto/role-type';
import { User } from '@dto/user';
import { ForbiddenError } from '@errors/forbidden-error';
import { ValidationError } from '@errors/validation-error';
import { logger, serviceErrorHandler } from '@shared';
import { createRole } from '@use-cases/create-role';
import { createUser } from '@use-cases/create-user';
import { deleteReport } from '@use-cases/delete-report';
import { deleteRole } from '@use-cases/delete-role';
import { deleteUser } from '@use-cases/delete-user';
import { getReport } from '@use-cases/get-report';
import { listReports } from '@use-cases/list-reports';
import { listRoles } from '@use-cases/list-roles';
import { listUsers } from '@use-cases/list-users';
import { updateReport } from '@use-cases/update-report';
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

  // app.get(
  //   '/v1/clients/:clientId/reports',
  //   addon.checkValidToken(),
  //   async (req: JiraRequest, res: Response) => {
  //     try {
  //       if (!req.context || !req.context?.clientKey) {
  //         throw new ValidationError('invalid payload or request');
  //       }
  //       const { clientKey } = req.context;

  //       const reports: Report[] = await listReports(clientKey);

  //       res.send(reports);
  //     } catch (error) {
  //       logger.error(`Error storing data: ${error}`);
  //       res.sendStatus(500);
  //     }
  //   },
  // );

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

  app.get(
    '/v1/clients/:clientId/reports',
    addon.checkValidToken(),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body || !req.context || !req.context?.clientKey) {
          throw new ValidationError('invalid payload or request');
        }
        // const { clientKey } = req.context;

        const reports = [
          {
            id: '9d81d1ec-712c-4d5f-a45e-812f5a92a64a',
            emailTitleSubject: 'CTO: Technical status & key metrics',
            frequency: 'Weekly',
            role: 'CTO',
            projects: ['1345', '1061'],
            recipients: ['teamlead@example.com', 'manager@example.com'],
          },
          {
            id: 'de6d5a56-28dc-4b1b-96b1-68c238273e62',
            emailTitleSubject: 'CEO: Key status & insights',
            frequency: 'Monthly',
            role: 'CEO',
            projects: ['1345', '1061'],
            recipients: ['manager@example.com', 'hr@example.com'],
          },
          {
            id: '65b857cf-28ff-43e8-8e68-cb967cd003b3',
            emailTitleSubject: 'CCO: Key status & insights',
            frequency: 'Fortnightly',
            role: 'CCO',
            projects: ['1345', '1061'],
            recipients: ['it.support@example.com', 'operations@example.com'],
          },

          {
            id: '78423df2-2e22-42d3-b64b-bdf55a63b5af',
            emailTitleSubject: 'CFO: Budget & key milestones',
            frequency: 'Weekly',
            role: 'CFO',
            projects: ['1345', '1061', '2033'],
            recipients: ['marketing@example.com', 'strategy@example.com'],
          },
          {
            id: '4a03aa85-1a9d-4df1-b6e8-b83f37bc1259',
            emailTitleSubject: 'CBO: Key metrics & updates',
            frequency: 'Fortnightly',
            role: 'CBO',
            projects: ['1345', '1856'],
            recipients: ['sales@example.com', 'manager@example.com'],
          },
        ];

        res.send(reports);
      } catch (error) {
        logger.error(`Error storing data: ${error}`);
        res.sendStatus(500);
      }
    },
  );
}
