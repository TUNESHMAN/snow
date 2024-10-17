import * as cdk from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigateway';
import * as certificateManager from 'aws-cdk-lib/aws-certificatemanager';
import * as cloudFront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as route53Targets from 'aws-cdk-lib/aws-route53-targets';
import * as s3 from 'aws-cdk-lib/aws-s3';

import { RemovalPolicy } from 'aws-cdk-lib';
import { ViewerProtocolPolicy } from 'aws-cdk-lib/aws-cloudfront';

import { Construct } from 'constructs';

interface ApiCloudFrontDistributionProps
  extends Pick<
    cloudFront.DistributionProps,
    'comment' | 'priceClass' | 'enabled'
  > {
  /**
   * The stage name which the distribution is being used with
   */
  stageName: string;
  /**
   * The domain name which the distribution is being used with
   */
  domainName: string;
  /**
   * The api subdomain
   */
  apiSubDomain: string;
  /**
   * The domain certificate arn
   */
  domainCertificateArn: string;
  /**
   * A reference to the api which the cloudfront distribution will target
   */
  api: apigw.RestApi;
  /**
   * The cloud front price class
   */
  priceClass: cloudFront.PriceClass;
  /**
   * Whether or not the distribution is enabled
   */
  enabled: boolean;
  /**
   * The comment associated with the distribution
   */
  comment: string;
  /**
   * An optional edge function for the distribution
   */
  edgeFunction?: cloudFront.experimental.EdgeFunction;
}

type FixedApiCloudFrontDistributionProps = Omit<
  cloudFront.DistributionProps,
  'comment' | 'priceClass' | 'enabled' | 'responseHeadersPolicy'
>;

export class ApiCloudFrontDistribution extends Construct {
  public readonly distribution: cloudFront.Distribution;
  public readonly accessLogsBucket: s3.Bucket;
  private readonly api: apigw.RestApi;

  constructor(
    scope: Construct,
    id: string,
    props: ApiCloudFrontDistributionProps,
  ) {
    super(scope, id);

    this.api = props.api;

    const edgeLambdas: cloudFront.EdgeLambda[] = props.edgeFunction
      ? [
          {
            functionVersion: props.edgeFunction.currentVersion,
            eventType: cloudFront.LambdaEdgeEventType.VIEWER_REQUEST,
          },
        ]
      : [];

    this.accessLogsBucket = new s3.Bucket(this, id + 'AccessLogs', {
      enforceSSL: true,
      autoDeleteObjects: true,
      objectOwnership: s3.ObjectOwnership.OBJECT_WRITER,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      bucketName: `${props.stageName}-distribution-access-logs`,
    });

    const fixedProps: FixedApiCloudFrontDistributionProps = {
      httpVersion: cloudFront.HttpVersion.HTTP3,
      defaultBehavior: {
        edgeLambdas,
        responseHeadersPolicy:
          // https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-response-headers-policies.html#managed-response-headers-policies-security
          cloudFront.ResponseHeadersPolicy
            .CORS_ALLOW_ALL_ORIGINS_WITH_PREFLIGHT,
        origin: new origins.RestApiOrigin(this.api, {
          originPath: '/api',
          readTimeout: cdk.Duration.seconds(60),
        }),
        allowedMethods: cloudFront.AllowedMethods.ALLOW_ALL,
        compress: true,
        cachePolicy: cloudFront.CachePolicy.CACHING_DISABLED,
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        originRequestPolicy:
          cloudFront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
      },
      domainNames: [props.apiSubDomain],
      sslSupportMethod: cloudFront.SSLMethod.SNI,
      minimumProtocolVersion: cloudFront.SecurityPolicyProtocol.TLS_V1_2_2021,
      logBucket: this.accessLogsBucket,
      certificate: certificateManager.Certificate.fromCertificateArn(
        this,
        id + 'Certificate',
        props.domainCertificateArn,
      ),
    };

    this.distribution = new cloudFront.Distribution(this, id, {
      // fixed props
      ...fixedProps,
      // custom props
      priceClass: props.priceClass
        ? props.priceClass
        : cloudFront.PriceClass.PRICE_CLASS_100,
      enabled: props.enabled ? props.enabled : true,
      comment: `${props.stageName} api distribution`,
    });

    // get the hosted zone based on domain name lookup
    const zone: route53.IHostedZone = route53.HostedZone.fromLookup(
      this,
      'HostedZone' + id,
      {
        domainName: `${props.domainName}`,
      },
    );

    // create the alias record for the api for this particular stage
    const subDomainRecord: route53.ARecord = new route53.ARecord(
      this,
      'Alias' + id,
      {
        zone,
        recordName: props.apiSubDomain,
        target: route53.RecordTarget.fromAlias(
          new route53Targets.CloudFrontTarget(this.distribution),
        ),
      },
    );
    subDomainRecord.applyRemovalPolicy(cdk.RemovalPolicy.DESTROY);
    this.distribution.applyRemovalPolicy(RemovalPolicy.DESTROY);
  }
}
