import { scheduleEvent } from '@adapters/secondary/schedule-events';
import { config } from '@config';
import { Report } from '@dto/report';
import { logger } from '@shared';

const destinationQueueArn = config.get('destinationQueueArn');
const scheduleRoleArn = config.get('scheduleRoleArn');
const scheduleGroupName = config.get('scheduleGroupName');
const destinationDeadLetterQueueArn = config.get(
  'destinationDeadLetterQueueArn',
);

export async function processStreamUseCase(report: Report): Promise<Report> {
  await scheduleEvent(
    report,
    destinationQueueArn,
    scheduleRoleArn,
    scheduleGroupName,
    destinationDeadLetterQueueArn,
  );

  logger.info(
    `report scheduled for id ${report.id} for date ${report.reminderDate}`,
  );

  return report;
}
