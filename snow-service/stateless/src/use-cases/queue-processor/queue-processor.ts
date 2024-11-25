import { getById, upsert } from '@adapters/secondary/database-adapter';
import { getEpics, getOAuthToken } from '@adapters/secondary/jira-adapter';
import { publishMessage } from '@adapters/secondary/queue-adapter';
import { putObject } from '@adapters/secondary/s3-adapter';
import { config } from '@config';
import { Client } from '@dto/client';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ReportAudit, ReportAuditStatuses } from '@dto/report-audit';
import { ContentTag, RoleType } from '@dto/role-type';
import { User } from '@dto/user';
import { schema as reportAuditSchema } from '@schemas/report-audit';
import { getISOString, schemaValidator } from '@shared';
import { filterEpicData } from '@shared/filters/filter-epics';
import { logger } from '@shared/index';
import { projectStatus } from '@shared/report-sections';
import { reportTemplate } from '@shared/templates/report-template';
import { SQSRecord } from 'aws-lambda';
import { v4 as uuid } from 'uuid';

const emailQueueUrl = config.get('emailQueueUrl');
const serviceTableName = config.get('serviceTableName');
const reportBucketName = config.get('reportBucketName');

export async function queueProcessorUseCase(
  newEvent: SQSRecord,
): Promise<SQSRecord> {
  const report = JSON.parse(newEvent.body) as Report;

  logger.info(`processing scheduled report: ${report.id}`);

  const client = await getById<Client>(
    { pk: `CLIENT#${report.clientId}`, sk: '#CLIENT' },
    serviceTableName,
  );

  const role = await getById<RoleType>(
    {
      pk: `CLIENT#${report.clientId}`,
      sk: `ROLE#${report.roleTypeId}`,
    },
    serviceTableName,
  );

  const tags = role.content;

  // TODO change this to be an array of userIds using Recipients
  const reportUserIds = [report.userId];

  for (const userId of reportUserIds) {
    const user = await getById<User>(
      { pk: `CLIENT#${report.clientId}`, sk: `USER#${userId}` },
      serviceTableName,
    );
    const { jiraUserId } = user;

    const oauthToken = await getOAuthToken(client, jiraUserId);

    // const sprintData = await getPreviousSprintIssues(
    //   oauthToken,
    //   client,
    //   'HW',
    //   jiraUserId
    // );

    const reportFragments: string[] = [];

    for (const projectId of report.projectIds) {
      reportFragments.push(projectId);
      const epicData = await getEpics(
        oauthToken,
        client,
        projectId,
        jiraUserId,
      );
      for (const reportContent of tags) {
        let reportContentOutput: string;
        switch (reportContent) {
          case ContentTag.Status:
            const filteredEpicData = filterEpicData(epicData);
            reportContentOutput = await projectStatus(
              filteredEpicData,
              role.name,
              user.communicationPreferences,
            );
            break;

          default:
            reportContentOutput = '';
            break;
        }
        reportFragments.push(reportContentOutput);
      }
      reportFragments.push('\n');
    }

    const fragmentsContent = reportFragments.join('\n');

    const content = reportTemplate(
      role.name,
      fragmentsContent.replace(/(?:\r\n|\r|\n)/g, '<br>'),
    );

    await putObject(
      reportBucketName,
      `${client.id}/${userId}/${report.id}.txt`,
      content,
    );

    logger.info(
      'Report added to S3:',
      `${client.id}/${userId}/${report.id}.txt`,
    );
  }

  await publishMessage(emailQueueUrl, report);

  const processedAuditRecordId = uuid();
  const processedDate = getISOString();

  const processedAuditRecord: ReportAudit = {
    id: processedAuditRecordId,
    pk: `REPORT#${report.id}`,
    sk: `REPORTAUDIT#${processedAuditRecordId}`,
    reportId: report.id,
    type: Entity.ReportAudit,
    status: ReportAuditStatuses.Processed,
    created: processedDate,
    updated: processedDate,
  };

  schemaValidator(reportAuditSchema, processedAuditRecord);

  await upsert<ReportAudit>(
    processedAuditRecord,
    serviceTableName,
    processedAuditRecord.id,
  );

  return newEvent;
}
