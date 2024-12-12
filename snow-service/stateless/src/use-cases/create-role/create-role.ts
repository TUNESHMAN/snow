import {
  checkClientExists,
  upsert,
} from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Entity } from '@dto/entity';
import { ContentTag, RoleType } from '@dto/role-type';
import { ValidationError } from '@errors/validation-error';
import { schema as roleSchema } from '@schemas/role-type';
import { getISOString } from '@shared/date-utils';
import { schemaValidator } from '@shared/schema-validator';
import { v4 as uuid } from 'uuid';

const serviceTableName = config.get('serviceTableName');

export const createRole = async (
  role: { content: string[]; name: string },
  clientKey: string,
) => {
  const roleId = uuid();
  const createdDate = getISOString();
  const contentTags: ContentTag[] = [];

  await checkClientExists(clientKey, serviceTableName);

  for (const contentString of role.content) {
    const contentTagKey = Object.keys(ContentTag).find(
      (key) =>
        ContentTag[key as keyof typeof ContentTag].toLowerCase() ===
        contentString.toLowerCase(),
    );

    if (contentTagKey) {
      contentTags.push(ContentTag[contentTagKey as keyof typeof ContentTag]);
    } else {
      throw new ValidationError(
        `tag '${contentString}' is not one of the allowed content tag values`,
      );
    }
  }

  const newRole: RoleType = {
    id: roleId,
    pk: `CLIENT#${clientKey}`,
    sk: `ROLE#${roleId}`,
    type: Entity.Role,
    name: role.name,
    created: createdDate,
    updated: createdDate,
    clientId: clientKey,
    content: contentTags,
  };

  schemaValidator(roleSchema, newRole);

  await upsert<RoleType>(newRole, serviceTableName, newRole.id);

  return newRole;
};
