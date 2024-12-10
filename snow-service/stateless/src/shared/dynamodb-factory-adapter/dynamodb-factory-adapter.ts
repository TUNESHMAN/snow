import {
  AttributeValue,
  CreateTableCommand,
  CreateTableCommandInput,
  DeleteItemCommand,
  DeleteItemCommandInput,
  DescribeTableCommand,
  DynamoDBClient,
  GetItemCommand,
  GetItemCommandInput,
  PutItemCommand,
  PutItemCommandInput,
  ResourceNotFoundException,
  ScanCommand,
  ScanCommandInput,
  UpdateItemCommand,
  UpdateItemCommandInput,
} from '@aws-sdk/client-dynamodb';
import { config } from '../../config';
const addonTableName = config.get('addonTableName');
const forgeTableName = config.get('forgeTableName');
const installationTableName = config.get('installationTableName');

type Logger = {
  info: (message: string) => void;
  error: (message: string, error: unknown) => void;
};

export type Options = {
  table?: string;
  [key: string]: unknown;
};

type Item = Record<string, AttributeValue>;

function getAsObject<T>(val: T | string): T | object | string {
  if (typeof val === 'string') {
    try {
      val = JSON.parse(val);
    } catch (e) {
      console.log(e);
    }
  }
  return val;
}

function getAsString(val: Record<string, any>): string {
  if (typeof val === 'string') {
    return val;
  }
  return JSON.stringify(val);
}

function toDynamoDBOpts(opts: Options): Options {
  const dynamoDBOpts = { ...opts };
  delete dynamoDBOpts.table;
  return dynamoDBOpts;
}

class DynamoDBAdapter {
  InstallationClientKeyTable = installationTableName;
  SettingsTable = forgeTableName;
  client: DynamoDBClient;
  table: string;
  logger: Logger;

  constructor(logger: Logger, opts: Options) {
    this.client = new DynamoDBClient(toDynamoDBOpts(opts));
    this.table = addonTableName;
    this.logger = logger;

    this._prepareDb();
  }

  async _prepareDb() {
    await Promise.all([
      this._createTableIfNotExists({
        AttributeDefinitions: [
          {
            AttributeName: 'clientKey',
            AttributeType: 'S',
          },
          {
            AttributeName: 'key',
            AttributeType: 'S',
          },
        ],
        KeySchema: [
          {
            AttributeName: 'clientKey',
            KeyType: 'HASH',
          },
          {
            AttributeName: 'key',
            KeyType: 'RANGE',
          },
        ],
        BillingMode: 'PAY_PER_REQUEST',
        TableName: this.table,
      }),
      this._createTableIfNotExists({
        AttributeDefinitions: [
          {
            AttributeName: 'installationId',
            AttributeType: 'S',
          },
        ],
        KeySchema: [
          {
            AttributeName: 'installationId',
            KeyType: 'HASH',
          },
        ],
        BillingMode: 'PAY_PER_REQUEST',
        TableName: this.InstallationClientKeyTable,
      }),
      this._createTableIfNotExists({
        AttributeDefinitions: [
          {
            AttributeName: 'installationId',
            AttributeType: 'S',
          },
          {
            AttributeName: 'key',
            AttributeType: 'S',
          },
        ],
        KeySchema: [
          {
            AttributeName: 'installationId',
            KeyType: 'HASH',
          },
          {
            AttributeName: 'key',
            KeyType: 'RANGE',
          },
        ],
        BillingMode: 'PAY_PER_REQUEST',
        TableName: this.SettingsTable,
      }),
    ]);
  }

  async _createTableIfNotExists(createTableInput: CreateTableCommandInput) {
    const { TableName } = createTableInput;
    try {
      await this.client.send(new DescribeTableCommand({ TableName }));
    } catch (error) {
      if (error instanceof ResourceNotFoundException) {
        this.logger.info(
          `DynamoDB table not found: ${TableName}, attempting to create...`,
        );
        try {
          await this.client.send(new CreateTableCommand(createTableInput));
        } catch (error) {
          this.logger.error(`Failed to create table: ${TableName}`, error);
          this.logger.info(
            'Please see README for instructions on how to create the table manually.',
          );
        }
      } else {
        throw error;
      }
    }
  }

  async get(
    key: string,
    clientKey: string,
  ): Promise<(object & { installationId?: string }) | string | undefined> {
    const res = await this.client.send(
      new GetItemCommand({
        TableName: this.table,
        Key: {
          clientKey: { S: clientKey },
          key: { S: key },
        },
        ConsistentRead: true,
      } as GetItemCommandInput),
    );

    return getAsObject(res?.Item?.val?.S);
  }

  async saveInstallation(val: Record<string, any>, clientKey: string) {
    const clientSetting = await this.set('clientInfo', val, clientKey);

    const forgeInstallationId =
      typeof clientSetting === 'string' ? '' : clientSetting?.installationId;
    if (forgeInstallationId) {
      await this.associateInstallations(forgeInstallationId, clientKey);
    }

    return clientSetting;
  }

  async set(key: string, val: Record<string, any>, clientKey: string) {
    await this.client.send(
      new PutItemCommand({
        TableName: this.table,
        Item: {
          clientKey: { S: clientKey },
          key: { S: key },
          val: { S: getAsString(val) },
          createdAt: { N: new Date().getTime().toString() },
        },
      } as PutItemCommandInput),
    );
    return this.get(key, clientKey);
  }

  async del(key: string, clientKey: string) {
    await this.client.send(
      new DeleteItemCommand({
        TableName: this.table,
        Key: {
          clientKey: { S: clientKey },
          key: { S: key },
        },
      } as DeleteItemCommandInput),
    );
  }

  async getAllClientInfos(): Promise<object[]> {
    let res: { Items?: Item[]; LastEvaluatedKey?: Record<string, any> } = {};
    let items: Item[] = [];
    let params: ScanCommandInput = {
      TableName: this.table,
      FilterExpression: '#key = :key',
      ExpressionAttributeNames: {
        '#key': 'key',
      },
      ExpressionAttributeValues: {
        ':key': { S: 'clientInfo' },
      },
    };

    do {
      res = await this.client.send(new ScanCommand(params));
      items = [...items, ...(res.Items || [])];
      params = { ...params, ExclusiveStartKey: res.LastEvaluatedKey };
    } while (typeof res.LastEvaluatedKey !== 'undefined');

    return items
      .sort(
        (a, b) =>
          (a.createdAt && parseInt(a.createdAt.N as string, 10)) -
          (b.createdAt && parseInt(b.createdAt.N as string, 10)),
      )
      .map((item) => {
        const val = item.val && item.val.S;
        try {
          return JSON.parse(val as string);
        } catch (e) {
          return val;
        }
      });
  }

  isMemoryStore() {
    return false;
  }

  async associateInstallations(forgeInstallationId: string, clientKey: string) {
    await this.client.send(
      new UpdateItemCommand({
        TableName: this.InstallationClientKeyTable,
        Key: {
          installationId: { S: forgeInstallationId },
        },
        UpdateExpression: 'SET clientKey = :clientKey',
        ExpressionAttributeValues: {
          ':clientKey': { S: clientKey },
        },
      } as UpdateItemCommandInput),
    );
  }

  async deleteAssociation(forgeInstallationId: string): Promise<boolean> {
    try {
      await this.client.send(
        new DeleteItemCommand({
          TableName: this.InstallationClientKeyTable,
          Key: {
            installationId: { S: forgeInstallationId },
          },
        } as DeleteItemCommandInput),
      );
      return true;
    } catch (error) {
      if (error instanceof ResourceNotFoundException) {
        return false;
      }
      throw error;
    }
  }

  async getClientSettingsForForgeInstallation(
    forgeInstallationId: string,
  ): Promise<object | null | string> {
    const keyResponse = await this.client.send(
      new GetItemCommand({
        TableName: this.InstallationClientKeyTable,
        Key: {
          installationId: { S: forgeInstallationId },
        },
        ConsistentRead: true,
      } as GetItemCommandInput),
    );

    const clientKey = keyResponse?.Item?.clientKey?.S;
    if (!clientKey) {
      return null;
    }

    const val = await this.get('clientInfo', clientKey);
    if (!val) {
      return null;
    }
    return val;
  }

  // Storage interface for Forge settings
  forForgeInstallation(installationId: string) {
    return {
      del: async (key: string) => {
        await this.client.send(
          new DeleteItemCommand({
            TableName: this.SettingsTable,
            Key: {
              installationId: { S: installationId },
              key: { S: key },
            },
          } as DeleteItemCommandInput),
        );
      },
      get: async (key: string) => {
        const res = await this.client.send(
          new GetItemCommand({
            TableName: this.SettingsTable,
            Key: {
              installationId: { S: installationId },
              key: { S: key },
            },
            ConsistentRead: true,
          }),
        );

        return getAsObject(res?.Item?.val?.S || null);
      },
      set: async (key: string, val: Record<string, any>) => {
        await this.client.send(
          new PutItemCommand({
            TableName: this.SettingsTable,
            Item: {
              installationId: { S: installationId },
              key: { S: key },
              val: { S: getAsString(val) },
              createdAt: { N: new Date().getTime().toString() },
            },
          }),
        );

        return val;
      },
    };
  }
}

export const dynamodbAdapter = function (logger: Logger, opts: Options) {
  if (arguments.length === 0) {
    return DynamoDBAdapter;
  }

  return new DynamoDBAdapter(logger, opts);
};
