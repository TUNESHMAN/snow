import { upsert } from '@adapters/secondary/database-adapter';
import {
  axiosGet,
  axiosPost,
  getConnectToken,
} from '@adapters/secondary/jira-adapter';
import { encryptField } from '@adapters/secondary/kms-adapter';
import { config } from '@config';
import { AddonSettings } from '@dto/addon-settings';
import { Client } from '@dto/client';
import { CustomField, CustomFields } from '@dto/custom-field';
import { Entity } from '@dto/entity';
import { BaseRoleType, baseRoleTypes, RoleType } from '@dto/role-type';
import { schema as clientSchema } from '@schemas/client';
import { schema as customFieldSchema } from '@schemas/custom-field';
import { schema as roleTypeSchema } from '@schemas/role-type';
import { getISOString, logger, schemaValidator } from '@shared';
import { v4 as uuid } from 'uuid';

const serviceTableName = config.get('serviceTableName');

type Values = {
  key: string;
  clientKey: string;
  oauthClientId: string;
  publicKey: string;
  sharedSecret: string;
  serverVersion: string;
  pluginsVersion: string;
  baseUrl: string;
  displayUrl: string;
  productType: string;
  description: string;
  eventType: string;
  displayUrlServicedeskHelpCenter: string;
};

export async function processAddonStreamUseCase(
  addon: AddonSettings,
): Promise<Client> {
  const createdDate = getISOString();

  const values: Values = JSON.parse(addon.val);

  const createdClientRecord: Client = {
    id: addon.clientKey,
    pk: `CLIENT#${addon.clientKey}`,
    sk: `#CLIENT`,
    type: Entity.Client,
    created: createdDate,
    updated: createdDate,
    oauthClientId: await encryptField(values.oauthClientId),
    sharedSecret: await encryptField(values.sharedSecret),
    baseUrl: values.baseUrl,
    key: values.key,
    activated: false,
    softwareKey: uuid(),
  };

  schemaValidator(clientSchema, createdClientRecord);

  const client = await upsert<Client>(
    createdClientRecord,
    serviceTableName,
    createdClientRecord.id,
  );

  logger.info(`client record created for id ${createdClientRecord.id}`);

  logger.debug(`creating base roles for clientId ${client.id}`);

  const rolePromises = baseRoleTypes.map((role: BaseRoleType) => {
    const createRole: RoleType = {
      id: role.id,
      pk: `CLIENT#${client.id}`,
      sk: `ROLE#${role.id}`,
      type: Entity.Role,
      name: role.name,
      clientId: client.id,
      created: createdDate,
      updated: createdDate,
      content: role.content,
    };

    schemaValidator(roleTypeSchema, createRole);

    logger.info(
      `role record created for id ${createRole.name} for clientId ${createRole.clientId}`,
    );

    return upsert<RoleType>(createRole, serviceTableName, createRole.id);
  });

  await Promise.all(rolePromises);

  logger.debug(`all base roles created successfully for clientId ${client.id}`);

  const connectTokenCreate = await getConnectToken(
    'POST',
    'rest/api/3/field',
    createdClientRecord,
  );

  for (const customField of CustomFields) {
    const options = {
      headers: {
        Authorization: `JWT ${connectTokenCreate}`,
      },
    };

    const response = await axiosPost(
      createdClientRecord.baseUrl,
      'rest/api/3/field',
      {
        name: customField.name,
        type: 'com.atlassian.jira.plugin.system.customfieldtypes:select',
      },
      options,
    );
    const fieldId = response.id;

    const connectTokenGet = await getConnectToken(
      'GET',
      `rest/api/3/field/${fieldId}/contexts`,
      createdClientRecord,
    );
    const optionsGet = {
      headers: {
        Authorization: `JWT ${connectTokenGet}`,
      },
    };
    const contextResponse = await axiosGet(
      createdClientRecord.baseUrl,
      `rest/api/3/field/${fieldId}/contexts`,
      optionsGet,
    );
    const contextId = contextResponse.values[0].id;

    const connectTokenUpdate = await getConnectToken(
      'POST',
      `rest/api/3/field/${fieldId}/context/${contextId}/option`,
      client,
    );

    const options2 = {
      headers: {
        Authorization: `JWT ${connectTokenUpdate}`,
      },
    };
    const values = customField.values.map((value) => ({ value }));

    await axiosPost(
      client.baseUrl,
      `rest/api/3/field/${fieldId}/context/${contextId}/option`,
      {
        options: values,
      },
      options2,
    );

    const createCustomField: CustomField = {
      id: Number(fieldId.replace('customfield_', '')),
      pk: `CLIENT#${client.id}`,
      sk: `CUSTOMFIELD#${customField.name.toUpperCase().replace(/ /g, '_')}`,
      type: Entity.CustomField,
      name: customField.name,
      values: customField.values,
      description: customField.description,
      clientId: client.id,
      created: createdDate,
      updated: createdDate,
    };

    schemaValidator(customFieldSchema, createCustomField);

    logger.info(
      `custom field record created for id ${customField.name} for clientId ${createCustomField.clientId}`,
    );

    upsert<CustomField>(
      createCustomField,
      serviceTableName,
      createCustomField.id.toString(),
    );
  }

  return createdClientRecord;
}
