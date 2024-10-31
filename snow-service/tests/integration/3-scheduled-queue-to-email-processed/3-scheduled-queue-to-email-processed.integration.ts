import { generateRandomId, queryItems } from '@packages/aws-async-test-library';

import { config } from '@config';
import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ReportAudit, ReportAuditStatuses } from '@dto/report-audit';
import { publishMessage } from '@packages/aws-async-test-library/sqs/publish-message';
import { Stage } from '../../../types';
import { getStage } from '../../../utils';

const stage = getStage(process.env.STAGE as Stage) as Stage;

const region = config.get('region');
const accountId = config.get('accountId');

const destinationQueueUrl = `https://sqs.${region}.amazonaws.com/${accountId}/${stage}-snow-report-processing-schedule-queue`;

// set up our constants
const tableName = `service-table-${stage}`;

//                             _______________________   _____________   ____________________   ___________________
//                             |   Scheduler Queue   |   |  Handler  |   |    Email queue   |   | Email Processor |
// --> put message (report) -->|      (SQS queue)    |-->| (Lambda)  |-->|    (SQS queue)   |-->|   (Lambda)      |--> Check audit records ✔️
//                             -----------------------   -------------   --------------------   -------------------

describe('3-scheduled-queue-to-email-processed', () => {
  it('should process the email and create the correct audit records', async () => {
    expect.assertions(2);

    // arrange
    const id = generateRandomId();
    const userId = '5c5a107b4f37f144ac730781';

    const report: Report = {
      id,
      pk: `USER#${userId}`,
      userId: userId,
      sk: `REPORT#${id}`,
      reminderDate: '2024-01-01T01:01:00Z', // we put this in the past so it is invoked straight away
      type: Entity.Report,
      userEmail: 'lee.gilmore@leighton.com',
      created: '2024-10-21T12:00:00Z',
      updated: '2024-10-21T12:30:00Z',
      reportTypeId: 'e8c1d2f4-4b2a-4411-b76b-59e7f64ab349',
      roleTypeId: 'f8a1c7e9-3bb8-4b61-b3c9-1b46df8e5b97',
      clientId: "d7c6269c-ce8e-35c3-8860-9b5dccf82f15",
      sendEmail: false, // used to ensure testing does not send emails
    };

    // act - publish the message to the processing queue
    await publishMessage(destinationQueueUrl, report);

    // assert - check that the audit records have been written correctly (created and scheduled records)
    const queryParams = {
      tableName: tableName,
      partitionKeyName: 'pk',
      partitionKeyValue: 'sk',
      gsiPartitionKeyName: 'reportId',
      gsiPartitionKeyValue: report.id,
      gsiSortKeyName: 'type',
      exactSortKeyValue: Entity.ReportAudit,
      gsiIndexName: `${tableName}-type-by-report-id-gsi`,
      maxIterations: 5,
      delayInSeconds: 10,
    };

    const auditRecords = (await queryItems(queryParams)) as ReportAudit[];

    const statuses = auditRecords.map((record) => record.status);

    expect(statuses).toContain(ReportAuditStatuses.Processed);
    expect(statuses).toContain(ReportAuditStatuses.Emailed);
  }, 60000);
});
