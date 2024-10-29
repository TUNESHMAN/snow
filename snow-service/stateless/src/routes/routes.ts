import { BoardsResponse } from '@adapters/secondary/jira-adapter';
import { config } from '@config';
import { logger } from '@shared';
import { createReport } from '@use-cases/create-report';
import { getAllBoards } from '@use-cases/get-all-boards';
import { AddOn } from 'atlassian-connect-express';
import { Express, Request, Response } from 'express';
import * as fs from 'fs';
import path from 'path';

const lambdaTaskRoot = config.get('lambdaTaskRoot');

export default function routes(app: Express, addon: AddOn) {
  // Redirect root path to /atlassian-connect.json,
  // which will be served by atlassian-connect-express.
  app.get('/', (req: Request, res: Response) => {
    res.redirect('/atlassian-connect.json');
  });

  app.get('/atlassian-connect.json', (req: Request, res: Response) => {
    const atlassianConnectSrc = fs
      .readFileSync(path.resolve(lambdaTaskRoot, 'atlassian-connect.json'))
      .toString();

    res.set('Content-Type', 'application/json');
    res.send(atlassianConnectSrc);
  });

  // used for the alb healthcheck
  app.get('/health', async (req: Request, res: Response) => {
    console.log(`healthcheck`);
    res.send('healthy service');
  });

  // This is an example route used by "generalPages" module (see atlassian-connect.json).
  // Verify that the incoming request is authenticated with Atlassian Connect.
  app.get(
    '/hello-world',
    addon.authenticate(),
    (req: Request, res: Response) => {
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

  app.get(
    '/web-components',
    addon.authenticate(),
    (req: Request, res: Response) => {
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

  app.get('/report', addon.authenticate(), (req: Request, res: Response) => {
    res.render('report.hbs');
  });

  app.post(
    '/reports',
    addon.checkValidToken(),
    async ({ body }: Request, res: Response) => {
      try {
        if (!body) {
          throw new Error('payload is required');
        }
        const newReport = body;

        await createReport(newReport);

        res.send('report created');
      } catch (error) {
        logger.error(`Error storing data: ${error}`);
        res.sendStatus(500);
      }
    },
  );

  app.get('/projects', addon.authenticate(), (req: Request, res: Response) => {
    try {
      getAllBoards(req, addon).then((data: BoardsResponse) => {
        console.log('DATA: ', data);
        res.render('projects.hbs', {
          title: 'Atlassian Connect',
          projects: data?.values,
        });
      });
    } catch (e) {
      console.log('ERROR: ', e);
      res.sendStatus(500);
    }
  });
}
