import {
  ActionAfterCompletion,
  CreateScheduleCommand,
  CreateScheduleCommandOutput,
  DeleteScheduleCommand,
  DeleteScheduleCommandOutput,
  FlexibleTimeWindowMode,
  GetScheduleCommand,
  GetScheduleCommandOutput,
  SchedulerClient,
  ScheduleState,
  UpdateScheduleCommand,
  UpdateScheduleCommandOutput,
} from '@aws-sdk/client-scheduler';
import { RateExpressions } from '@dto/rate-expressions';
import { ValidationError } from '@errors/validation-error';

import {
  formatISODatetimeForScheduler,
  generateMonthlyCron,
} from '@shared/date-utils';
import { logger } from '@shared/logger';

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
  let scheduleExpression = getScheduleExpression(reportDate, reportDateCron);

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

const getScheduleExpression = (
  reportDate: string,
  reportDateCron: string | undefined,
): string => {
  let rateExpression: RateExpressions;

  let scheduleExpression = `at(${formatISODatetimeForScheduler(reportDate)})`;

  if (reportDateCron) {
    const rateExpressionKey = Object.keys(RateExpressions).find(
      (key) => key === reportDateCron.toLowerCase(),
    );

    if (rateExpressionKey) {
      rateExpression =
        RateExpressions[rateExpressionKey as keyof typeof RateExpressions];
      scheduleExpression = `rate(${rateExpression})`;
      if (rateExpressionKey === 'monthly') {
        scheduleExpression = `cron(${generateMonthlyCron(reportDate)})`;
      }
    } else {
      throw new ValidationError(
        `tag '${reportDateCron}' is not one of the allowed rate expression values`,
      );
    }
  }
  return scheduleExpression;
};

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

export async function getScheduledEvent(
  eventId: string,
  scheduleGroupName: string,
): Promise<GetScheduleCommandOutput | null> {
  try {
    const result = await client.send(
      new GetScheduleCommand({
        Name: eventId,
        GroupName: scheduleGroupName,
      }),
    );
    return result;
  } catch (error) {
    logger.debug(`schedule does not exist`);
    return null;
  }
}

export async function updateScheduledEvent({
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
}: ScheduleEventInput): Promise<UpdateScheduleCommandOutput> {
  let scheduleExpression = getScheduleExpression(reportDate, reportDateCron);

  const result = await client.send(
    new UpdateScheduleCommand({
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
