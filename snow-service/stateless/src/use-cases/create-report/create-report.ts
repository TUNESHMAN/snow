import { upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ValidationError } from '@errors/validation-error';
import { schema as reportSchema } from '@schemas/report';
import { getISOString } from '@shared/date-utils';
import { schemaValidator } from '@shared/schema-validator';
import { v4 as uuid } from 'uuid';

const serviceTableName = config.get('serviceTableName');

export const createReport = async (report: Report, clientId: string) => {
  const reportId = uuid();
  const createdDate = getISOString();
  const currentDate = new Date();
  const futureDate = new Date(currentDate.getTime() - 6 * 20000); // TODO - this needs to be the actual report date on the request
  const isoString = futureDate.toISOString();

  if (!report.projectIds.length) {
    throw new ValidationError(`there must be at least 1 project id provided`);
  }

  const newReport: Report = {
    id: reportId,
    pk: `CLIENT#${clientId}`,
    sk: `REPORT#${reportId}`,
    reminderDate: isoString,
    type: Entity.Report,
    created: createdDate,
    updated: createdDate,
    sendEmail: true,
    roleTypeId: report.roleTypeId,
    userId: report.userId,
    clientId: clientId,
    emailSubject: report.emailSubject,
    projectIds: report.projectIds,
  };

  schemaValidator(reportSchema, newReport);

  await upsert<Report>(newReport, serviceTableName, newReport.id);

  return newReport;
};
