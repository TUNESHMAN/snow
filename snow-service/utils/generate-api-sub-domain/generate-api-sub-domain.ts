import { Stage } from '../../types';

export function generateApiSubDomain(
  stageName: string,
  domainName: string,
): string {
  switch (stageName) {
    case Stage.prod:
      return `api.${domainName}`.toLowerCase();
    case Stage.develop:
      return `api-develop.${domainName}`.toLowerCase();
    case Stage.staging:
      return `api-staging.${domainName}`.toLowerCase();
    case Stage.test:
      return `api-test.${domainName}`.toLowerCase();
    default:
      return `api-${stageName}.${domainName}`.toLowerCase();
  }
}
