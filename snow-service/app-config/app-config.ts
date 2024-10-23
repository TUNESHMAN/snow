import { Region, Stage } from '../types';

export interface EnvironmentConfig {
  shared: {
    stage: Stage;
    serviceName: string;
    metricNamespace: string;
    logging: {
      logLevel: 'DEBUG' | 'INFO' | 'ERROR';
      logEvent: 'true' | 'false';
    };
    email: {
      fromEmailAddress: string;
    };
    atlassianAuthorizationUrl: string;
  };
  env: {
    account: string;
    region: string;
  };
  stateless: {
    api: {
      domainName: string;
      domainCertificateArn: string;
    };
  };
  stateful: {
    addonTableName: string;
    forgeTableName: string;
    installationTableName: string;
    serviceTableName: string;
  };
}

export const getEnvironmentConfig = (stage: Stage): EnvironmentConfig => {
  switch (stage) {
    case Stage.test:
      return {
        shared: {
          logging: {
            logLevel: 'DEBUG',
            logEvent: 'true',
          },
          serviceName: `snow-service-${Stage.test}`,
          metricNamespace: `snow-${Stage.test}`,
          stage: Stage.test,
          email: {
            fromEmailAddress: 'noreply@test.snow.leightonlabs.com',
          },
          atlassianAuthorizationUrl: 'https://oauth-2-authorization-server.services.atlassian.com'
        },
        stateless: {
          api: {
            domainName: 'test.snow.leightonlabs.com',
            domainCertificateArn:
              'arn:aws:acm:us-east-1:209479303682:certificate/f9630079-cb06-496b-964e-df653fc58fa5',
          },
        },
        env: {
          account: '209479303682',
          region: Region.london,
        },
        stateful: {
          addonTableName: `AddonSettings-${Stage.test}`,
          forgeTableName: `ForgeSettings-${Stage.test}`,
          installationTableName: `InstallationClientKeys-${Stage.test}`,
          serviceTableName: `service-table-${Stage.test}`,
        },
      };
    case Stage.staging:
      return {
        shared: {
          logging: {
            logLevel: 'DEBUG',
            logEvent: 'true',
          },
          serviceName: `snow-service-${Stage.staging}`,
          metricNamespace: `snow-${Stage.staging}`,
          stage: Stage.staging,
          email: {
            fromEmailAddress: 'noreply@staging.snow.leightonlabs.com',
          },
          atlassianAuthorizationUrl: 'https://oauth-2-authorization-server.services.atlassian.com'
        },
        stateless: {
          api: {
            domainName: 'staging.snow.leightonlabs.com',
            domainCertificateArn:
              'arn:aws:acm:us-east-1:209479303682:certificate/f9630079-cb06-496b-964e-df653fc58fa5',
          },
        },
        env: {
          account: '209479303682',
          region: Region.london,
        },
        stateful: {
          addonTableName: `AddonSettings-${Stage.staging}`,
          forgeTableName: `ForgeSettings-${Stage.staging}`,
          installationTableName: `InstallationClientKeys-${Stage.staging}`,
          serviceTableName: `service-table-${Stage.staging}`,
        },
      };
    case Stage.prod:
      return {
        shared: {
          logging: {
            logLevel: 'INFO',
            logEvent: 'true',
          },
          serviceName: `snow-service-${Stage.prod}`,
          metricNamespace: `snow-${Stage.prod}`,
          stage: Stage.prod,
          email: {
            fromEmailAddress: 'noreply@snow.leightonlabs.com',
          },
          atlassianAuthorizationUrl: 'https://oauth-2-authorization-server.services.atlassian.com'
        },
        stateless: {
          api: {
            domainName: 'prod.snow.leightonlabs.com',
            domainCertificateArn:
              'arn:aws:acm:us-east-1:209479303682:certificate/f9630079-cb06-496b-964e-df653fc58fa5',
          },
        },
        env: {
          account: '209479303682',
          region: Region.london,
        },
        stateful: {
          addonTableName: `AddonSettings-${Stage.prod}`,
          forgeTableName: `ForgeSettings-${Stage.prod}`,
          installationTableName: `InstallationClientKeys-${Stage.prod}`,
          serviceTableName: `service-table-${Stage.prod}`,
        },
      };
    case Stage.develop:
      return {
        shared: {
          logging: {
            logLevel: 'DEBUG',
            logEvent: 'true',
          },
          serviceName: `snow-service-${Stage.develop}`,
          metricNamespace: `snow-${Stage.develop}`,
          stage: Stage.develop,
          email: {
            fromEmailAddress: 'noreply@develop.snow.leightonlabs.com',
          },
          atlassianAuthorizationUrl: 'https://oauth-2-authorization-server.services.atlassian.com'
        },
        stateless: {
          api: {
            domainName: 'develop.snow.leightonlabs.com',
            domainCertificateArn:
              'arn:aws:acm:us-east-1:209479303682:certificate/f9630079-cb06-496b-964e-df653fc58fa5',
          },
        },
        env: {
          account: '209479303682',
          region: Region.london,
        },
        stateful: {
          addonTableName: `AddonSettings-${Stage.develop}`,
          forgeTableName: `ForgeSettings-${Stage.develop}`,
          installationTableName: `InstallationClientKeys-${Stage.develop}`,
          serviceTableName: `service-table-${Stage.develop}`,
        },
      };
    default:
      return {
        shared: {
          logging: {
            logLevel: 'DEBUG',
            logEvent: 'true',
          },
          serviceName: `snow-service-${stage}`,
          metricNamespace: `snow-${stage}`,
          stage: stage,
          email: {
            fromEmailAddress: 'noreply@develop.snow.leightonlabs.com',
          },
          atlassianAuthorizationUrl: 'https://oauth-2-authorization-server.services.atlassian.com'
        },
        stateless: {
          api: {
            domainName: 'develop.snow.leightonlabs.com',
            domainCertificateArn:
              'arn:aws:acm:us-east-1:209479303682:certificate/f9630079-cb06-496b-964e-df653fc58fa5',
          },
        },
        env: {
          account: '209479303682',
          region: Region.london,
        },
        stateful: {
          addonTableName: `AddonSettings-${stage}`,
          forgeTableName: `ForgeSettings-${stage}`,
          installationTableName: `InstallationClientKeys-${stage}`,
          serviceTableName: `service-table-${stage}`,
        },
      };
  }
};
