import { AddOn } from 'atlassian-connect-express';
import { Request, Response, Express } from 'express';

export default function routes(app: Express, addon: AddOn) {
  // Redirect root path to /atlassian-connect.json,
  // which will be served by atlassian-connect-express.
  app.get('/', (req: Request, res: Response) => {
    res.redirect('/atlassian-connect.json');
  });

  // let middlewareClientSrc = fs.readFileSync(path.resolve(process.env.LAMBDA_TASK_ROOT as string, 'atlassian-connect.json')).toString();
  // app.get('/', (req: Request, res: Response) => {
  //   res.set('Content-Type', 'text/javascript');
  //   res.send(middlewareClientSrc);
  // });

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
      // Rendering a template is easy; the render method takes two params: the name of the component or template file, and its props.
      // Handlebars and jsx are both supported, but please note that jsx changes require `npm run watch-jsx` in order to be picked up by the server.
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

  // Add additional route handlers here...
}
