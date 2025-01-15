import path from 'path';
import { Region, Stage } from '../types';

export interface EnvironmentConfig {
  shared: {
    stage: Stage;
    serviceName: string;
    metricNamespace: string;
    dashboardName: string;
    dashboardDescription: string;
    createDashboard: boolean;
    logging: {
      logLevel: 'DEBUG' | 'INFO' | 'ERROR';
      logEvent: 'true' | 'false';
      sampleRate: string;
    };
    email: {
      fromEmailAddress: string;
      engineeringTeamEmailGroup: string;
    };
    atlassianAuthorizationUrl: string;
    dataPath?: string;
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
    reportBucketName: string;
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
            sampleRate: '0'
          },
          serviceName: `snow-service-${Stage.test}`,
          metricNamespace: `snow-${Stage.test}`,
          dashboardName: `${Stage.test}-snow-dashboard`,
          dashboardDescription: `Snow Dashboard for ${Stage.test}`,
          createDashboard: true,
          stage: Stage.test,
          email: {
            fromEmailAddress: 'noreply@test.snow.leightonlabs.com',
            engineeringTeamEmailGroup: 'snowdevengineeringteam@leighton.com',
          },
          atlassianAuthorizationUrl:
            'https://oauth-2-authorization-server.services.atlassian.com',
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
          reportBucketName: `${Stage.test}-snow-report-bucket`,
        },
      };
    case Stage.staging:
      return {
        shared: {
          logging: {
            logLevel: 'DEBUG',
            logEvent: 'false',
            sampleRate: '0'
          },
          serviceName: `snow-service-${Stage.staging}`,
          metricNamespace: `snow-${Stage.staging}`,
          dashboardName: `${Stage.staging}-snow-dashboard`,
          dashboardDescription: `Snow Dashboard for ${Stage.staging}`,
          createDashboard: true,
          stage: Stage.staging,
          email: {
            fromEmailAddress: 'noreply@staging.snow.leightonlabs.com',
            engineeringTeamEmailGroup: 'snowdevengineeringteam@leighton.com',
          },
          atlassianAuthorizationUrl:
            'https://oauth-2-authorization-server.services.atlassian.com',
        },
        stateless: {
          api: {
            domainName: 'staging.snow.leightonlabs.com',
            domainCertificateArn:
              'arn:aws:acm:us-east-1:180294193327:certificate/2183e393-5797-4748-847c-fafdf298874b',
          },
        },
        env: {
          account: '180294193327',
          region: Region.london,
        },
        stateful: {
          addonTableName: `AddonSettings-${Stage.staging}`,
          forgeTableName: `ForgeSettings-${Stage.staging}`,
          installationTableName: `InstallationClientKeys-${Stage.staging}`,
          serviceTableName: `service-table-${Stage.staging}`,
          reportBucketName: `${Stage.staging}-snow-report-bucket`,
        },
      };
    case Stage.prod:
      return {
        shared: {
          logging: {
            logLevel: 'INFO',
            logEvent: 'false',
            sampleRate: '0'
          },
          serviceName: `snow-service-${Stage.prod}`,
          metricNamespace: `snow-${Stage.prod}`,
          dashboardName: `${Stage.prod}-snow-dashboard`,
          dashboardDescription: `Snow Dashboard for ${Stage.prod}`,
          createDashboard: true,
          stage: Stage.prod,
          email: {
            fromEmailAddress: 'noreply@snow.leightonlabs.com',
            engineeringTeamEmailGroup: 'snowprodengineeringteam@leighton.com',
          },
          atlassianAuthorizationUrl:
            'https://oauth-2-authorization-server.services.atlassian.com',
        },
        stateless: {
          api: {
            domainName: 'app.snow.leightonlabs.com',
            domainCertificateArn:
              'arn:aws:acm:us-east-1:207567779919:certificate/c68b1bdc-ece0-44fd-a67a-1fb12e51055d',
          },
        },
        env: {
          account: '207567779919',
          region: Region.london,
        },
        stateful: {
          addonTableName: `AddonSettings-${Stage.prod}`,
          forgeTableName: `ForgeSettings-${Stage.prod}`,
          installationTableName: `InstallationClientKeys-${Stage.prod}`,
          serviceTableName: `service-table-${Stage.prod}`,
          reportBucketName: `${Stage.prod}-snow-report-bucket`,
        },
      };
    case Stage.develop:
      return {
        shared: {
          logging: {
            logLevel: 'DEBUG',
            logEvent: 'true',
            sampleRate: '0'
          },
          serviceName: `snow-service-${Stage.develop}`,
          metricNamespace: `snow-${Stage.develop}`,
          dashboardName: `${Stage.develop}-snow-dashboard`,
          dashboardDescription: `Snow Dashboard for ${Stage.develop}`,
          createDashboard: true,
          stage: Stage.develop,
          email: {
            fromEmailAddress: 'noreply@develop.snow.leightonlabs.com',
            engineeringTeamEmailGroup: 'snowdevengineeringteam@leighton.com',
          },
          atlassianAuthorizationUrl:
            'https://oauth-2-authorization-server.services.atlassian.com',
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
          reportBucketName: `${Stage.develop}-snow-report-bucket`,
        },
      };
    default:
      return {
        shared: {
          logging: {
            logLevel: 'DEBUG',
            logEvent: 'true',
            sampleRate: '0'
          },
          serviceName: `snow-service-${stage}`,
          metricNamespace: `snow-${stage}`,
          dashboardName: '',
          dashboardDescription: '',
          createDashboard: false,
          stage: stage,
          email: {
            fromEmailAddress: 'noreply@develop.snow.leightonlabs.com',
            engineeringTeamEmailGroup: 'snowdevengineeringteam@leighton.com',
          },
          atlassianAuthorizationUrl:
            'https://oauth-2-authorization-server.services.atlassian.com',
          dataPath: path.join(__dirname, '../data/'),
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
          reportBucketName: `${stage}-snow-report-bucket`,
        },
      };
  }
};
