import ace, { AddOn } from 'atlassian-connect-express';
import bodyParser from 'body-parser';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express, { Express, Request } from 'express';
import { engine } from 'express-handlebars';
import helmet from 'helmet';
import { default as logger, default as morgan } from 'morgan';
import nocache from 'nocache';
import path from 'path';
import routes from '../../../routes/routes';
import { addServerSideRendering } from '../../../server-side-rendering';
import {
  dynamodbAdapter,
  Options,
} from '../../../shared/dynamodb-factory-adapter/dynamodb-factory-adapter';

ace.store.register(
  'dynamodb',
  (logger: Console, opts: unknown) =>
    dynamodbAdapter(logger, opts as Options) as any,
);
const app: Express = express();
const addon: AddOn = ace(app);

const devEnv = app.get('env') === 'development';

morgan.token('url', redactJwtTokens);

app.use(morgan(devEnv ? 'dev' : 'combined'));
app.use(logger('tiny'));
app.use(bodyParser.json());

app.use(
  helmet.hsts({
    maxAge: 31536000,
    includeSubDomains: false,
  }),
);
app.use(
  helmet.referrerPolicy({
    policy: ['origin'],
  }),
);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(compression());

app.use(addon.middleware());

const viewsDir = path.join('views');

const handlebarsEngine = app.engine(
  '.hbs',
  engine({
    extname: '.hbs',
    layoutsDir: viewsDir,
    helpers: {
      json: (context: Record<string, any>) => JSON.stringify(context), // Registering the json helper here
    },
  }),
);
app.set('view engine', '.hbs');
app.set('views', viewsDir);

addServerSideRendering(app, handlebarsEngine);

const staticDir = path.join('public');
app.use(express.static(staticDir));

app.use(nocache());

routes(app, addon);

function redactJwtTokens(req: Request) {
  const url = req.originalUrl || req.url || '';
  const params = new URLSearchParams(url);
  let redacted = url;
  params.forEach((value, key) => {
    if (key.toLowerCase() === 'jwt') {
      redacted = redacted.replace(value, 'redacted');
    }
  });
  return redacted;
}

export default app;
