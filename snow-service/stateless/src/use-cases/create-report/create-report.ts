import { upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { schema as reportSchema } from '@schemas/report';
import { getISOString } from '@shared/date-utils';
import { schemaValidator } from '@shared/schema-validator';
import { v4 as uuid } from 'uuid';

const serviceTableName = config.get('serviceTableName');

export const createReport = async (
  report: { email: string },
  userAccountId: string,
  clientKey: string,
) => {
  const reportId = uuid();
  const createdDate = getISOString();
  const currentDate = new Date();
  const futureDate = new Date(currentDate.getTime() + 1 * 20000);
  const isoString = futureDate.toISOString();

  const newReport: Report = {
    id: reportId,
    pk: `USER#${userAccountId}`,
    sk: `REPORT#${reportId}`,
    reminderDate: isoString,
    type: Entity.Report,
    userEmail: report.email,
    created: createdDate,
    updated: createdDate,
    reportTypeId: 'e8c1d2f4-4b2a-4411-b76b-59e7f64ab349',
    sendEmail: true,
    roleTypeId: 'e8c1d2f4-4b2a-4411-b76b-59e7f64ab349',
    userId: userAccountId,
    clientId: clientKey,
  };

  schemaValidator(reportSchema, newReport);

  await upsert<Report>(newReport, serviceTableName, newReport.id);

  return newReport;
};
