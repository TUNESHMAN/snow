import { config } from '@config';
import { RoleType } from '@dto/role-type';
import { User } from '@dto/user';
import { ValidationError } from '@errors/validation-error';
import { logger, serviceErrorHandler } from '@shared';
import { createRole } from '@use-cases/create-role';
import { createUser } from '@use-cases/create-user';
import { deleteRole } from '@use-cases/delete-role';
import { deleteUser } from '@use-cases/delete-user';
import { listRoles } from '@use-cases/list-roles';
import { listUsers } from '@use-cases/list-users';
import { AddOn } from 'atlassian-connect-express';
import { Express, Request, Response } from 'express';
import * as fs from 'fs';
import path from 'path';

interface JiraRequest extends Request {
  context?: {
    userAccountId: string;
    clientKey: string;
  };
}

const lambdaTaskRoot = config.get('lambdaTaskRoot');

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

  // used for the alb healthcheck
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

  // app.post(
  //   '/v1/clients/:clientId/reports',
  //   addon.checkValidToken(),
  //   async (req: JiraRequest, res: Response) => {
  //     try {
  //       if (!req.body || !req.context || !req.context?.clientKey) {
  //         throw new ValidationError('invalid payload or request');
  //       }
  //       const newReport = req.body;
  //       const { clientKey } = req.context;

  //       logger.debug(`clientKey: ${clientKey}`);

  //       const report: Report = await createReport(newReport, clientKey);

  //       res.send(report);
  //     } catch (error) {
  //       serviceErrorHandler(error, res);
  //     }
  //   },
  // );

  app.post(
    '/v1/clients/:clientId/roles',
    addon.checkValidToken(),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body || !req.context || !req.context?.clientKey) {
          throw new ValidationError('invalid payload or request');
        }
        const newRole = req.body;
        const { clientKey } = req.context;

        const role: RoleType = await createRole(newRole, clientKey);

        res.send(role);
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
    addon.checkValidToken(),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body || !req.context || !req.context?.clientKey) {
          throw new ValidationError('invalid payload or request');
        }
        const { clientKey } = req.context;

        const roles: RoleType[] = await listRoles(clientKey);

        res.send(roles);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.delete(
    '/v1/clients/:clientId/roles/:roleId',
    addon.checkValidToken(),
    async (req: JiraRequest, res: Response) => {
      try {
        const { roleId } = req.params;
        if (!req.body || !req.context || !req.context?.clientKey || !roleId) {
          throw new ValidationError('invalid payload or request');
        }
        const { clientKey } = req.context;

        await deleteRole(clientKey, roleId);

        res.status(204).send({ message: 'Role deleted' });
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/users',
    addon.checkValidToken(),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body || !req.context || !req.context?.clientKey) {
          throw new ValidationError('invalid payload or request');
        }
        const { clientKey } = req.context;

        const users: User[] = await listUsers(clientKey);

        res.send(users);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.post(
    '/v1/clients/:clientId/users',
    addon.checkValidToken(),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.body || !req.context || !req.context?.clientKey) {
          throw new ValidationError('invalid payload or request');
        }
        const newUser = req.body;
        const { clientKey } = req.context;

        const user: User = await createUser(newUser, clientKey);

        res.send(user);
      } catch (error) {
        serviceErrorHandler(error, res);
      }
    },
  );

  app.delete(
    '/v1/clients/:clientId/users/:userId',
    addon.checkValidToken(),
    async (req: JiraRequest, res: Response) => {
      try {
        const { userId } = req.params;
        if (!req.context || !req.context?.clientKey || !userId) {
          throw new ValidationError('Invalid payload or request');
        }
        const { clientKey } = req.context;

        await deleteUser(clientKey, userId);

        res.status(204).send({ message: 'User deleted' });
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
