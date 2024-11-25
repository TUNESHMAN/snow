import { generateRandomId, queryItems } from '@packages/aws-async-test-library';

import { Entity } from '@dto/entity';
import { Report } from '@dto/report';
import { ReportAudit, ReportAuditStatuses } from '@dto/report-audit';
import { putItem } from '@packages/aws-async-test-library/dynamo-db/put-item';
import { getISOString } from '@shared/date-utils';
import { Stage } from '../../../types';
import { getStage } from '../../../utils';

const stage = getStage(process.env.STAGE as Stage) as Stage;

// set up our constants
const tableName = `service-table-${stage}`;

//                       ___________________     _____________    _____________   _________________
//                       |   Service Table  |    |   stream   |   |  handler  |   |   audit data   |
// --> put item (report) |    (DynamoDB)    | -->| (DynamoDB) |-->| (Lambda)  |-->|   (DynamoDB)   |-> Check audit records ✔️
//                       --------------------    --------------   -------------   ------------------

describe('dynamodb-to-scheduled', () => {
  it('should create the event on the scheduler correctly and create the correct audit records', async () => {
    expect.assertions(2);

    // arrange
    const id = generateRandomId();
    const userId = '4d8f0e97-6365-452a-9ba0-ab4219029f3c';
    const clientId = 'd7c6269c-ce8e-35c3-8860-9b5dccf82f15';

    const report: Report = {
      id,
      pk: `CLIENT#${clientId}`,
      userId: userId,
      sk: `REPORT#${id}`,
      reminderDate: getISOString(),
      type: Entity.Report,
      emailSubject: 'Snow Report',
      created: '2024-10-21T12:00:00Z',
      updated: '2024-10-21T12:30:00Z',
      roleTypeId: '2a58b07c-ab03-4199-888d-401cca567467',
      clientId: 'd7c6269c-ce8e-35c3-8860-9b5dccf82f15',
      sendEmail: false, // used to ensure testing does not send emails
      projectIds: [],
    };

    // act - put the report directly into the service dynamodb table
    await putItem(tableName, report);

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

    expect(statuses).toContain(ReportAuditStatuses.Created);
    expect(statuses).toContain(ReportAuditStatuses.Scheduled);
  }, 60000);
});
