import { getSprint } from '@adapters/secondary/jira-adapter';
import { config } from '@config';
import { Report } from '@dto/report';
import { ValidationError } from '@errors/validation-error';
import { logger } from '@shared';
import { createReport } from '@use-cases/create-report';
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
  app.get('/health', async (rreq: JiraRequest, res: Response) => {
    console.log(`healthcheck`);
    res.send('healthy service');
  });

  // This is an example route used by "generalPages" module (see atlassian-connect.json).
  // Verify that the incoming request is authenticated with Atlassian Connect.
  app.get(
    '/hello-world',
    addon.authenticate(),
    (req: JiraRequest, res: Response) => {
      //  app.get('/hello-world', (req: Request, res: Response) => {

      res.render(
        'hello-world.hbs', // change this to 'hello-world.jsx' to use the Atlaskit & React version
        {
          title: 'Atlassian Connect',
          //, issueId: req.query['issueId']
          //, browserOnly: true // you can set this to disable server-side rendering for react views
        },
      );
    },
  );

  // TODO: Remove
  app.get(
    '/snow-93',
    addon.authenticate(),
    async (req: JiraRequest, res: Response) => {
      const sprintStatusResponse = await getSprint(req, addon);
      res.render('snow-93.hbs', {
        title: 'TEST Snow 93',
        sprintStatus: JSON.stringify(sprintStatusResponse),
      });
    },
  );

  app.get(
    '/web-components',
    addon.authenticate(),
    (req: JiraRequest, res: Response) => {
      res.render('web-component-test.hbs', {
        title: 'Web Components',
        userOptions: [
          {
            label: 'John Doe',
            value: 'user_001',
          },
          {
            label: 'Jane Smith',
            value: 'user_002',
          },
          {
            label: 'Alex Johnson',
            value: 'user_003',
          },
          {
            label: 'Maria Garcia',
            value: 'user_004',
          },
          {
            label: 'David Lee',
            value: 'user_005',
          },
        ],
      });
    },
  );

  app.get(
    '/report',
    addon.authenticate(),
    (req: JiraRequest, res: Response) => {
      res.render('report.hbs');
    },
  );

  app.post(
    '/reports',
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
}
