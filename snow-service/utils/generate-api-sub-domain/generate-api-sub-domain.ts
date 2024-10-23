import { Stage } from '../../types';

export function generateApiSubDomain (
  stageName: string,
): string {
  switch (stageName) {
    case Stage.prod:
      return `api.app.snow.leightonlabs.com`;
    case Stage.develop:
      return `api.develop.snow.leightonlabs.com`;
    case Stage.staging:
      return `api.staging.snow.leightonlabs.com`;
    case Stage.test:
      return `api.test.snow.leightonlabs.com`;
    default:
      return `api-${stageName}.develop.snow.leightonlabs.com`;
  }
}
