import { Entity } from '@dto/entity/entity';

export enum ReportAuditStatuses {
  Created = 'CREATED',
  Scheduled = 'SCHEDULED',
  Processed = 'PROCESSED',
  Emailed = 'EMAILED',
  Amended = 'AMENDED',
  Deleted = 'DELETED',
}

export type ReportAudit = {
  id: string;
  reportId: string;
  pk: string;
  sk: string;
  status: string;
  created: string;
  updated: string;
  type: Entity;
};
