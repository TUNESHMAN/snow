import { Region, Stage } from '../types';

export interface EnvironmentConfig {
  stage: Stage;
  serviceName: string;
  metricNamespace: string;
  britishAirwaysHotelPackagesApi: string;
  britishAirwaysSearchUrl: string;
  britishAirwaysSearchApi: string;
  britishAirwaysLowPriceByMonthApi: string;
  logging: {
    logLevel: 'DEBUG' | 'INFO' | 'ERROR';
    logEvent: 'true' | 'false';
  };
  api: {
    domainName: string;
    domainCertificateArn: string;
  };
  client: {
    bucketName: string;
  };
  auth: {
    scopes: string[];
  };
  env: {
    account: string;
    region: string;
  };
}

export const getEnvironmentConfig = (stage: Stage): EnvironmentConfig => {
  switch (stage) {
    case Stage.test:
      return {
        logging: {
          logLevel: 'DEBUG',
          logEvent: 'true',
        },
        serviceName: `flights-search-service-${Stage.test}`,
        metricNamespace: `flight-search-${Stage.test}`,
        britishAirwaysHotelPackagesApi:
          'https://www.britishairways.com/solr/hotelPackages/select',
        britishAirwaysSearchApi:
          'https://www.britishairways.com/solr/lpbd/select',
        britishAirwaysLowPriceByMonthApi:
          'https://www.britishairways.com/solr/lpbm/select',
        britishAirwaysSearchUrl:
          'https://www.britishairways.com/travel/home/public/en_gb/',
        stage: Stage.test,
        api: {
          domainName: 'voyager.leightonlabs.com',
          domainCertificateArn:
            'arn:aws:acm:us-east-1:637423484803:certificate/4ff6801e-320f-4209-be78-07e2e54bf468',
        },
        client: {
          bucketName: `${Stage.test}-voyager-leightonlabs-client`,
        },
        auth: {
          scopes: ['email', 'openid', 'profile'],
        },
        env: {
          account: '637423484803', // ai-poc-develop
          region: Region.virgina,
        },
      };
    case Stage.staging:
      return {
        logging: {
          logLevel: 'DEBUG',
          logEvent: 'true',
        },
        serviceName: `flights-search-service-${Stage.staging}`,
        metricNamespace: `flight-search-${Stage.staging}`,
        britishAirwaysHotelPackagesApi:
          'https://www.britishairways.com/solr/hotelPackages/select',
        britishAirwaysSearchApi:
          'https://www.britishairways.com/solr/lpbd/select',
        britishAirwaysLowPriceByMonthApi:
          'https://www.britishairways.com/solr/lpbm/select',
        britishAirwaysSearchUrl:
          'https://www.britishairways.com/travel/home/public/en_gb/',
        stage: Stage.staging,
        api: {
          domainName: 'voyager.leightonlabs.com',
          domainCertificateArn:
            'arn:aws:acm:us-east-1:637423484803:certificate/4ff6801e-320f-4209-be78-07e2e54bf468',
        },
        client: {
          bucketName: `${Stage.staging}-voyager-leightonlabs-client`,
        },
        auth: {
          scopes: ['email', 'openid', 'profile'],
        },
        env: {
          account: process.env.CDK_DEFAULT_ACCOUNT as string,
          region: Region.virgina,
        },
      };
    case Stage.prod:
      return {
        logging: {
          logLevel: 'INFO',
          logEvent: 'false',
        },
        serviceName: `flights-search-service-${Stage.prod}`,
        metricNamespace: `flight-search-${Stage.prod}`,
        britishAirwaysHotelPackagesApi:
          'https://www.britishairways.com/solr/hotelPackages/select',
        britishAirwaysSearchApi:
          'https://www.britishairways.com/solr/lpbd/select',
        britishAirwaysLowPriceByMonthApi:
          'https://www.britishairways.com/solr/lpbm/select',
        britishAirwaysSearchUrl:
          'https://www.britishairways.com/travel/home/public/en_gb/',
        stage: Stage.prod,
        api: {
          domainName: 'voyager.leightonlabs.com',
          domainCertificateArn:
            'arn:aws:acm:us-east-1:637423484803:certificate/4ff6801e-320f-4209-be78-07e2e54bf468',
        },
        client: {
          bucketName: `${Stage.prod}-voyager-leightonlabs-client`,
        },
        auth: {
          scopes: ['email', 'openid', 'profile'],
        },
        env: {
          account: process.env.CDK_DEFAULT_ACCOUNT as string,
          region: Region.virgina,
        },
      };
    case Stage.develop:
      return {
        logging: {
          logLevel: 'DEBUG',
          logEvent: 'true',
        },
        serviceName: `flights-search-service-${Stage.develop}`,
        metricNamespace: `flight-search-${Stage.develop}`,
        britishAirwaysHotelPackagesApi:
          'https://www.britishairways.com/solr/hotelPackages/select',
        britishAirwaysSearchApi:
          'https://www.britishairways.com/solr/lpbd/select',
        britishAirwaysLowPriceByMonthApi:
          'https://www.britishairways.com/solr/lpbm/select',
        britishAirwaysSearchUrl:
          'https://www.britishairways.com/travel/home/public/en_gb/',
        stage: Stage.develop,
        api: {
          domainName: 'voyager.leightonlabs.com',
          domainCertificateArn:
            'arn:aws:acm:us-east-1:637423484803:certificate/4ff6801e-320f-4209-be78-07e2e54bf468',
        },
        client: {
          bucketName: `${Stage.develop}-voyager-leightonlabs-client`,
        },
        auth: {
          scopes: ['email', 'openid', 'profile'],
        },
        env: {
          account: '637423484803', // ai-poc-develop
          region: Region.virgina,
        },
      };
    default: // pr (ephemeral)
      return {
        logging: {
          logLevel: 'DEBUG',
          logEvent: 'true',
        },
        serviceName: `flights-search-service-${stage}`,
        metricNamespace: `flight-search-${stage}`,
        britishAirwaysHotelPackagesApi:
          'https://www.britishairways.com/solr/hotelPackages/select',
        britishAirwaysSearchApi:
          'https://www.britishairways.com/solr/lpbd/select',
        britishAirwaysLowPriceByMonthApi:
          'https://www.britishairways.com/solr/lpbm/select',
        britishAirwaysSearchUrl:
          'https://www.britishairways.com/travel/home/public/en_gb/',
        stage: stage,
        api: {
          domainName: 'voyager.leightonlabs.com',
          domainCertificateArn:
            'arn:aws:acm:us-east-1:637423484803:certificate/4ff6801e-320f-4209-be78-07e2e54bf468',
        },
        client: {
          bucketName: `${stage}-voyager-leightonlabs-client`,
        },
        auth: {
          scopes: ['email', 'openid', 'profile'],
        },
        env: {
          account: '637423484803', // ai-poc-develop
          region: Region.virgina,
        },
      };
  }
};
