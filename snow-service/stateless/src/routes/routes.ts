import { config } from '@config';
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

  // app.get(
  //   '/recipients',
  //   addon.authenticate(),
  //   (req: JiraRequest, res: Response) => {
  //     res.render('recipients.hbs', {
  //       title: 'Recipients',
  //       recipientsActive: true,
  //     });
  //   },
  // );

  // app.get('/roles', addon.authenticate(), (req: JiraRequest, res: Response) => {
  //   res.render('roles.hbs', {
  //     title: 'Roles',
  //     rolesActive: true,
  //   });
  // });

  // app.post(
  //   '/reports',
  //   addon.checkValidToken(),
  //   async (req: JiraRequest, res: Response) => {
  //     try {
  //       if (
  //         !req.body ||
  //         !req.context ||
  //         !req.context?.userAccountId ||
  //         !req.context?.clientKey
  //       ) {
  //         throw new ValidationError('invalid payload or request');
  //       }
  //       const newReport = req.body;
  //       const { userAccountId, clientKey } = req.context;

  //       const report: Report = await createReport(
  //         newReport,
  //         userAccountId,
  //         clientKey,
  //       );

  //       res.send(report);
  //     } catch (error) {
  //       logger.error(`Error storing data: ${error}`);
  //       res.sendStatus(500);
  //     }
  //   },
  // );
}
