import {
  checkClientExists,
  getById,
  upsert,
} from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { ContentTag, RoleType } from '@dto/role-type';
import { ResourceNotFoundError } from '@errors/resource-not-found';
import { ValidationError } from '@errors/validation-error';
import { schema as roleSchema } from '@schemas/role-type';
import { getISOString } from '@shared/date-utils';
import { schemaValidator } from '@shared/schema-validator';

const serviceTableName = config.get('serviceTableName');

export const updateRole = async (
  clientId: string,
  roleId: string,
  updatedRoleData: Partial<RoleType>,
): Promise<RoleType> => {
  await checkClientExists(clientId, serviceTableName);

  const role = await getById<RoleType>(
    {
      pk: `CLIENT#${clientId}`,
      sk: `ROLE#${roleId}`,
    },
    serviceTableName,
  );

  if (!role) {
    throw new ResourceNotFoundError(`role not found for id ${roleId}`);
  }

  if (
    updatedRoleData.content &&
    !updatedRoleData.content.every((tag) =>
      Object.values(ContentTag).includes(tag as ContentTag),
    )
  ) {
    throw new ValidationError('Invalid content tag provided');
  }

  const updatedRole: RoleType = {
    ...role,
    ...{
      name: updatedRoleData.name || role.name,
      content: updatedRoleData.content || role.content,
      updated: getISOString(),
    },
  };

  schemaValidator(roleSchema, updatedRole);

  await upsert<RoleType>(updatedRole, serviceTableName, roleId);

  return updatedRole;
};
