import {
  invokeBedrockApi,
  ModelResponses,
} from '@adapters/secondary/bedrock-adapter';
import { getById, upsert } from '@adapters/secondary/database-adapter';
import {
  getIssueDependencies,
  getIssueRisks,
  getIssues,
  getSprint,
} from '@adapters/secondary/jira-adapter';
import { publishMessage } from '@adapters/secondary/queue-adapter';
import { config } from '@config';
import { ActionPromptDto } from '@dto/action-prompt';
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

  // get client entry containing secret and baseUrl
  const client = await getById<Client>(
    { pk: `CLIENT#${report.clientId}`, sk: '#CLIENT' },
    serviceTableName,
  );

  const issues = await getIssues(client, report);
  const sprintData = await getSprint(client, report);

  logger.debug(`processing scheduled report`, sprintData);

  const prompt = `
  Human:   
  ${sprintData}

  From the JSON object gven process it using the xPaths given to produce the desired output.

  Using the Xpath fragments in this prompt process the <xpath>epicData.comment.comments.body</expath> fields and look for the project status. 

  The project status may look like 'on schedule' 'behind schedule' 'ahead of schedule' or words to that effect.

  Comments inside each epic are stamped with a <xpath>comment.comments.updated</xpath> field. Ordered comments so the most recent comment with a project status is used. 
  Don't use project status from earlier comments only use the most recent when creating the output.

  Rules for creating the output. 
  <rule>If you can't determine a status from the comments assume that it is 'on schedule'.</rule> 
  <rule>Count the total number of Epics and store it as 'totalNumberOfEpics'.</rule>
  <rule>Count the number of epics where the status is 'on schedule' 'behind schedule' 'ahead of schedule' or words to that effect.</rule>
  <rule>Create count variables for 'on schedule' 'behind schedule' 'ahead of schedule' named numOfOnScheduleEpics, numOfBehindScheduleEpics & numOfAheadOfScheduleEpics respectively</rule>
  
  Output format should not have any preamble or postamble and should output as a three sentences, each on a new line, substituting the variables where necessary.
  numOfOnScheduleEpics/totalNumberOfEpics are On Schedule
  numOfBehindScheduleEpics/totalNumberOfEpics are Behind Schedule
  numOfAheadOfScheduleEpics/totalNumberOfEpics are Ahead of Schedule

  Assistant:
  `;

  logger.debug(`Bedrock prompt`, prompt);

  const reportStatusPrompt: ActionPromptDto = {
    prompt,
    max_tokens_to_sample: 100,
    stop_sequences: [],
    contentType: 'application/json',
    accept: '*/*',
    top_p: 0.9,
    temperature: 0.5,
    top_k: 5,
  };

  const result: ModelResponses = await invokeBedrockApi(reportStatusPrompt);

  let contentArray: string[] = [];
  contentArray = [result[0].text];
  contentArray = [await getIssueRisks(issues), ...contentArray];
  contentArray = [await getIssueDependencies(issues), ...contentArray];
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
