import { getById, upsert } from '@adapters/secondary/database-adapter';
import {
  getOAuthToken,
  getPreviousSprintIssues,
} from '@adapters/secondary/jira-adapter';
import { publishMessage } from '@adapters/secondary/queue-adapter';
import { config } from '@config';
import { Client } from '@dto/client';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ReportAudit, ReportAuditStatuses } from '@dto/report-audit';
import { schema as reportAuditSchema } from '@schemas/report-audit';
import { getISOString, logger, schemaValidator } from '@shared';
import { SQSRecord } from 'aws-lambda';
import { v4 as uuid } from 'uuid';

const emailQueueUrl = config.get('emailQueueUrl');
const serviceTableName = config.get('serviceTableName');

export async function queueProcessorUseCase(
  newEvent: SQSRecord,
): Promise<SQSRecord> {
  logger.debug(`processing scheduled report: ${JSON.stringify(newEvent)}`);

  const report = JSON.parse(newEvent.body) as Report;

  logger.info(`processing scheduled report: ${report.id}`);

  // TODO - here we need to:
  // 1. Get data from Jira.
  // 2. Run it through Amazon Bedrock.

  const client = await getById<Client>(
    { pk: `CLIENT#${report.clientId}`, sk: '#CLIENT' },
    serviceTableName,
  );
  const oauthToken = await getOAuthToken(client, report.userId);

  const issues = await getPreviousSprintIssues(
    oauthToken,
    client,
    report,
    'KPROJ',
  );

  const sprintData = '';

  logger.debug(`processing scheduled report`, sprintData);

  let contentArray: string[] = [];
  report.content = contentArray.join('\n');

  logger.debug(`Generated report`, report);

  await publishMessage(emailQueueUrl, report);

  const processedAuditRecordId = uuid();
  const processedDate = getISOString();

  const processedAuditRecord: ReportAudit = {
    id: processedAuditRecordId,
    pk: `USER#${report.userId}`,
    sk: `REPORT#${report.id}#AUDIT#${processedAuditRecordId}`,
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
