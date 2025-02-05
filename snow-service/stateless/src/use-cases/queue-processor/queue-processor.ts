import { getById, query, upsert } from '@adapters/secondary/database-adapter';
import {
  getEpics,
  getOAuthToken,
  getPreviousSprintGoal,
  getPreviousSprintIssues,
} from '@adapters/secondary/jira-adapter';
import { publishMessage } from '@adapters/secondary/queue-adapter';
import { putObject } from '@adapters/secondary/s3-adapter';
import { config } from '@config';
import { Client } from '@dto/client';
import { CustomField } from '@dto/custom-field';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ReportAudit, ReportAuditStatuses } from '@dto/report-audit';
import { ContentTag, RoleType } from '@dto/role-type';
import { SprintDataResponse } from '@dto/sprint';
import { User } from '@dto/user';
import { schema as reportAuditSchema } from '@schemas/report-audit';
import { getISOString, schemaValidator } from '@shared';
import { filterEpicData } from '@shared/filters/filter-epics';
import { filterIssueData } from '@shared/filters/filter-issues';
import { logger } from '@shared/index';
import { commentsReports } from '@shared/report-sections/comments-reports';
import { customFieldsReports } from '@shared/report-sections/custom-fields-reports';
import { createProjectStatusRules } from '@shared/report-sections/project-status';
import { createCustomFieldsJSON } from '@shared/report-sections/report-templates';
import { createSprintGoalRules } from '@shared/report-sections/sprint-goal';
import { sprintStatus } from '@shared/report-sections/sprint-status';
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

  const tags: string[] = role.content;

  const userId = report.userId;

  const user = await getById<User>(
    { pk: `CLIENT#${report.clientId}`, sk: `USER#${userId}` },
    serviceTableName,
  );
  const { jiraUserId } = user;

  const oauthToken = await getOAuthToken(client, jiraUserId);

  const reportFragments: string[] = [];

  for (const projectId of report.projectIds) {
    reportFragments.push(`<h3>${projectId}</h3>`);
    let filteredEpicData;
    let customFieldRules = '';
    let sprintData: SprintDataResponse | undefined;
    let filteredIssueData;
    let epicData;
    let sprintRules = '';
    let epicRules = '';

    const { items } = await query<CustomField>(
      serviceTableName,
      '#pk = :pk AND begins_with(#sk, :skPrefix)',
      { ':pk': `CLIENT#${client.id}`, ':skPrefix': 'CUSTOMFIELD#' },
      { '#pk': 'pk', '#sk': 'sk' },
      undefined,
      50,
      undefined,
      undefined,
      true,
      undefined,
      true,
    );

    const customFields = items.filter((f) => tags.includes(f.name));

    if ([ContentTag.Status].some((tag: ContentTag) => tags.includes(tag))) {
      epicData = await getEpics(oauthToken, client, projectId, jiraUserId);
      filteredEpicData = filterEpicData(epicData);
    }
    if (
      [
        ContentTag.Risks,
        ContentTag.SprintStatus,
        ContentTag.Dependencies,
        ContentTag.Blockers,
        ContentTag.SentimentV2,
        ContentTag.RAG,
        ContentTag.Milestones,
        ContentTag.Budget,
      ].some((tag: ContentTag) => tags.includes(tag))
    ) {
      sprintData = await getPreviousSprintIssues(
        oauthToken,
        client,
        projectId,
        jiraUserId,
        customFields.map((field) => field.id),
      );
      filteredIssueData = filterIssueData(sprintData.sprintIssues);
    }

    for (const reportContent of tags) {
      let reportContentOutput = '';
      switch (reportContent) {
        case ContentTag.Status:
          epicRules += createProjectStatusRules();
          break;

        case ContentTag.SprintGoal:
          const sprintGoal = await getPreviousSprintGoal(
            oauthToken,
            client,
            projectId,
            jiraUserId,
          );
          sprintRules += createSprintGoalRules(
            `Sprint Goal: ` + (sprintGoal ? sprintGoal : 'None'),
          );
          break;
        case ContentTag.SprintStatus:
          reportContentOutput += await sprintStatus(
            {
              issues: filteredIssueData?.map((issue) => ({
                summary: issue.summary,
                status: issue.status,
              })),
            },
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

    if (filteredEpicData) {
      try {
        reportFragments.push(
          await commentsReports(
            filteredEpicData,
            epicRules,
            role.name,
            user.communicationPreferences,
          ),
        );
      } catch (error) {
        logger.error(
          `error creating report from comments using Bedrock: ${error}`,
        );
      }
    }

    if (filteredIssueData) {
      try {
        reportFragments.push(
          await commentsReports(
            filteredIssueData,
            sprintRules,
            role.name,
            user.communicationPreferences,
          ),
        );
      } catch (error) {
        logger.error(
          `error creating report from comments using Bedrock: ${error}`,
        );
      }
    }

    if (customFields.length) {
      customFieldRules = createCustomFieldsJSON(
        filteredIssueData,
        customFields,
      );
    }
    if (customFieldRules) {
      reportFragments.push(
        await customFieldsReports(
          customFieldRules,
          role.name,
          user.communicationPreferences,
        ),
      );
    }
  }

  const fragmentsContent = reportFragments.join('');

  const content = reportTemplate(role.name, fragmentsContent);

  await putObject(
    reportBucketName,
    `${client.id}/${userId}/${report.id}.txt`,
    content,
  );

  logger.info('Report added to S3:', `${client.id}/${userId}/${report.id}.txt`);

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
