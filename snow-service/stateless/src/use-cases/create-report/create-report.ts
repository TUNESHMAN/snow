import { upsert } from '@adapters/secondary/database-adapter';
import { config } from '@config';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ValidationError } from '@errors/validation-error';
import { schema as reportSchema } from '@schemas/report';
import { getISOString } from '@shared/date-utils';
import { logger } from '@shared/logger';
import { schemaValidator } from '@shared/schema-validator';
import { Stage } from 'types';
import { getStage } from 'utils';
import { v4 as uuid } from 'uuid';

const serviceTableName = config.get('serviceTableName');

export const createReport = async (report: Report, clientId: string) => {
  const reportId = uuid();
  const createdDate = getISOString();

  const stage = getStage(process.env.STAGE as Stage) as Stage;

  const skipEmail =
    process.env.skipEmail &&
      process.env.skipEmail === 'true' &&
      ![Stage.staging, Stage.prod, Stage.test, Stage.develop].includes(stage)
      ? true
      : false;

  if (!report.projectIds.length) {
    throw new ValidationError(`there must be at least 1 project id provided`);
  }

  const ttl = !report.reminderDateCron
    ? Math.floor((new Date(report.reminderDate).getTime() + 60 * 1000) / 1000)
    : undefined;

  if (ttl) {
    logger.debug(
      `TTL set as ${ttl} for one off scheduled report with id ${reportId}`,
    );
  } else {
    logger.debug(
      `Recurring report schedule of ${report.reminderDateCron} set for report ${reportId}`,
    );
  }

  const newReport: Report = {
    id: reportId,
    pk: `CLIENT#${clientId}`,
    sk: `REPORT#${reportId}`,
    reminderDate: report.reminderDate,
    reminderDateCron: report.reminderDateCron,
    type: Entity.Report,
    created: createdDate,
    updated: createdDate,
    sendEmail: skipEmail ? false : true,
    roleTypeId: report.roleTypeId,
    userId: report.userId,
    clientId: clientId,
    emailSubject: report.emailSubject,
    projectIds: report.projectIds,
    TTL: ttl,
  };


  logger.debug(`test skip email value ${skipEmail}`,);
  logger.debug(`test stage ${stage}`,);
  logger.debug(`test skip email value ${process.env?.skipEmail ?? 'undefined'}`,);

  logger.debug(
    `test response ${JSON.stringify(newReport)}`,
  );

  schemaValidator(reportSchema, newReport);

  await upsert<Report>(newReport, serviceTableName, newReport.id);

  return newReport;
};
