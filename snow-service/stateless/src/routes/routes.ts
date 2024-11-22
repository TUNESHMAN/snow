import { config } from '@config';
import { Report } from '@dto/report';
import { RoleType } from '@dto/role-type';
import { ValidationError } from '@errors/validation-error';
import { logger } from '@shared';
import { createReport } from '@use-cases/create-report';
import { createRole } from '@use-cases/create-role';
import { deleteRole } from '@use-cases/delete-role';
import { listRoles } from '@use-cases/list-roles';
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

  app.post(
    '/v1/clients/:clientId/reports',
    addon.checkValidToken(),
    async (req: JiraRequest, res: Response) => {
      try {
        if (
          !req.body ||
          !req.context ||
          !req.context?.userAccountId ||
          !req.context?.clientKey
        ) {
          throw new ValidationError('invalid payload or request');
        }
        const newReport = req.body;
        const { userAccountId, clientKey } = req.context;

        logger.debug(
          `userAccountId: ${userAccountId}, clientKey: ${clientKey}`,
        );

        const report: Report = await createReport(
          newReport,
          userAccountId,
          clientKey,
        );

        res.send(report);
      } catch (error) {
        logger.error(`Error storing data: ${error}`);
        res.sendStatus(500);
      }
    },
  );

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
        logger.error(`Error storing data: ${error}`);
        res.sendStatus(500);
      }
    },
  );

  app.get(
    '/v1/clients/:clientId/reports',
    addon.checkValidToken(),
    async (req: JiraRequest, res: Response) => {
      try {
        if (!req.context || !req.context?.clientKey) {
          throw new ValidationError('invalid payload or request');
        }
        const { clientKey } = req.context;

        const reports: Report[] = await listReports(clientKey);

        res.send(reports);
      } catch (error) {
        logger.error(`Error storing data: ${error}`);
        res.sendStatus(500);
      }
    },
  );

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
        logger.error(`Error storing data: ${error}`);
        res.sendStatus(500);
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

        res.sendStatus(204);
      } catch (error) {
        logger.error(`Error storing data: ${error}`);
        res.sendStatus(500);
      }
    },
  );
}
