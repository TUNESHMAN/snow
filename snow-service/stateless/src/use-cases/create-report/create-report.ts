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

export const createReport = async (
  report: { email: string; projectIds: string[]; emailSubject: string },
  userAccountId: string,
  clientKey: string,
) => {
  const reportId = uuid();
  const createdDate = getISOString();
  const currentDate = new Date();
  const futureDate = new Date(currentDate.getTime() - 6 * 20000);
  const isoString = futureDate.toISOString();

  if (!report.projectIds.length) {
    throw new ValidationError(`there must be at least 1 project id provided`);
  }

  const newReport: Report = {
    id: reportId,
    pk: `USER#${userAccountId}`,
    sk: `REPORT#${reportId}`,
    reminderDate: isoString,
    type: Entity.Report,
    userEmail: report.email,
    created: createdDate,
    updated: createdDate,
    sendEmail: true,
    roleTypeId: '99d81e02-c751-4019-9b55-ab20c29986fe',
    userId: userAccountId,
    clientId: clientKey,
    emailSubject: report.emailSubject,
    projectIds: report.projectIds,
  };

  schemaValidator(reportSchema, newReport);

  await upsert<Report>(newReport, serviceTableName, newReport.id);

  return newReport;
};
