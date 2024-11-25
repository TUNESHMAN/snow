import {
  ActionAfterCompletion,
  CreateScheduleCommand,
  CreateScheduleCommandOutput,
  DeleteScheduleCommand,
  DeleteScheduleCommandOutput,
  FlexibleTimeWindowMode,
  SchedulerClient,
  ScheduleState,
} from '@aws-sdk/client-scheduler';

import { formatISODatetimeForScheduler } from '@shared/date-utils';

const client = new SchedulerClient({});

export interface ScheduleEventInput {
  eventId: string;
  event: Record<string, any>;
  destinationQueueArn: string;
  scheduleRoleArn: string;
  scheduleGroupName: string;
  destinationDeadLetterQueueArn: string;
  enabled: boolean;
  reportDate: string;
  reportDateCron?: string;
  endDate?: string;
}

export async function scheduleEvent({
  eventId,
  event,
  destinationQueueArn,
  scheduleRoleArn,
  scheduleGroupName,
  destinationDeadLetterQueueArn,
  reportDate,
  enabled,
  reportDateCron,
  endDate,
}: ScheduleEventInput): Promise<CreateScheduleCommandOutput> {
  let scheduleExpression = reportDateCron
    ? `cron(${reportDateCron})`
    : `at(${formatISODatetimeForScheduler(reportDate)})`;

  const result = await client.send(
    new CreateScheduleCommand({
      Name: eventId,
      GroupName: scheduleGroupName,
      State: enabled ? ScheduleState.ENABLED : ScheduleState.DISABLED,
      ActionAfterCompletion: ActionAfterCompletion.DELETE,
      Target: {
        RoleArn: scheduleRoleArn,
        Arn: destinationQueueArn,
        Input: JSON.stringify(event),
        DeadLetterConfig: { Arn: destinationDeadLetterQueueArn },
      },
      FlexibleTimeWindow: {
        Mode: FlexibleTimeWindowMode.OFF,
      },
      Description: `${eventId} was created.`,
      ScheduleExpression: scheduleExpression,
      StartDate: new Date(reportDate),
      EndDate: endDate ? new Date(endDate) : undefined,
    }),
  );

  return result;
}

export async function deleteScheduledEvent(
  eventId: string,
  scheduleGroupName: string,
): Promise<DeleteScheduleCommandOutput> {
  const result = await client.send(
    new DeleteScheduleCommand({
      Name: eventId,
      GroupName: scheduleGroupName,
    }),
  );
  return result;
}
