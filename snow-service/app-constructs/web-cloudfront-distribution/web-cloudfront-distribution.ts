import * as cdk from 'aws-cdk-lib';
import * as certificateManager from 'aws-cdk-lib/aws-certificatemanager';
import * as cloudFront from 'aws-cdk-lib/aws-cloudfront';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as route53Targets from 'aws-cdk-lib/aws-route53-targets';

import { Construct } from 'constructs';

interface WebCloudFrontDistributionProps
  extends Pick<cloudFront.CloudFrontWebDistributionProps, 'enabled'> {
  /**
   * The stage name which the distribution is being used with
   */
  stageName: string;
  /**
   * The removal policy for the distribution
   */
  removalPolicy: cdk.RemovalPolicy;
  /**
   * Whether or not the distribution is enabled
   */
  enabled: boolean;
  /**
   * The domain certificate arn
   */
  domainCertArn: string;
  /**
   * The origin access identity
   */
  originAccessIdentity: cloudFront.OriginAccessIdentity;
  /**
   * The s3 bucket which the distribution will target
   */
  bucket: s3.Bucket;
  /**
   * The domain for route53
   */
  domainName: string;
  /**
   * The sub domain for the distribution
   */
  subDomain: string;
  /**
   * An optional edge function for the distribution
   */
  edgeFunction?: cloudFront.experimental.EdgeFunction;
}

type FixedWebCloudFrontDistributionProps = Omit<
  cloudFront.CloudFrontWebDistributionProps,
  'enabled'
>;

export class WebCloudFrontDistribution extends Construct {
  public readonly distribution: cloudFront.CloudFrontWebDistribution;

  constructor(
    scope: Construct,
    id: string,
    props: WebCloudFrontDistributionProps,
  ) {
    super(scope, id);

    const lambdaFunctionAssociations: cloudFront.LambdaFunctionAssociation[] =
      props.edgeFunction
        ? [
            {
              lambdaFunction: props.edgeFunction.currentVersion,
              eventType: cloudFront.LambdaEdgeEventType.VIEWER_REQUEST,
            },
          ]
        : [];

    const fixedProps: FixedWebCloudFrontDistributionProps = {
      errorConfigurations: [
        {
          errorCode: 404,
          responseCode: 200,
          responsePagePath: '/index.html',
        },
      ],
      originConfigs: [
        {
          s3OriginSource: {
            s3BucketSource: props.bucket,
            originAccessIdentity: props.originAccessIdentity,
          },
          behaviors: [
            {
              isDefaultBehavior: true,
              lambdaFunctionAssociations,
            },
          ],
        },
      ],
      viewerProtocolPolicy: cloudFront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      comment: `${props.stageName} client web distribution`,
      defaultRootObject: 'index.html',
      priceClass: cloudFront.PriceClass.PRICE_CLASS_100,
      loggingConfig: {
        bucket: new s3.Bucket(this, 'DistAccessLogs' + id, {
          bucketName:
            `${props.stageName}-distribution-access-logs`.toLowerCase(),
          objectOwnership: s3.ObjectOwnership.OBJECT_WRITER,
          autoDeleteObjects: true,
          removalPolicy: cdk.RemovalPolicy.DESTROY,
          serverAccessLogsPrefix: 'access-logs/',
          enforceSSL: true,
          serverAccessLogsBucket: new s3.Bucket(
            this,
            'DistBucketAccessLogs' + id,
            {
              removalPolicy: cdk.RemovalPolicy.DESTROY,
              autoDeleteObjects: true,
              bucketName: `${props.stageName}-web-access-logs`.toLowerCase(),
            },
          ),
        }),
      },
      // we need to pull in the certificate
      viewerCertificate: cloudFront.ViewerCertificate.fromAcmCertificate(
        certificateManager.Certificate.fromCertificateArn(
          this,
          'Certificate',
          props.domainCertArn,
        ),
        {
          securityPolicy: cloudFront.SecurityPolicyProtocol.TLS_V1_2_2021,
          sslMethod: cloudFront.SSLMethod.SNI,
          aliases: [
            ...(props.stageName === 'prod'
              ? [
                  props.subDomain,
                  `www.${props.subDomain}`,
                  `*.${props.subDomain}`,
                ]
              : [props.subDomain]),
          ],
        },
      ),
      httpVersion: cloudFront.HttpVersion.HTTP3,
    };

    this.distribution = new cloudFront.CloudFrontWebDistribution(this, id, {
      // fixed props
      ...fixedProps,
      // custom props
      ...props,
    });

    this.distribution.applyRemovalPolicy(props.removalPolicy);

    // add security headers using an override as the prop is not available yet
    // https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-response-headers-policies.html#managed-response-headers-policies-security
    const cfnDistribution = this.distribution.node
      .defaultChild as cloudFront.CfnDistribution;

    cfnDistribution.addPropertyOverride(
      'DistributionConfig.DefaultCacheBehavior.ResponseHeadersPolicyId',
      cloudFront.ResponseHeadersPolicy.SECURITY_HEADERS.responseHeadersPolicyId,
    );

    // get the hosted zone based on domain name lookup
    const zone: route53.IHostedZone = route53.HostedZone.fromLookup(
      this,
      'HostedZone',
      {
        domainName: `${props.domainName}`,
      },
    );

    const subDomainRecord: route53.ARecord = new route53.ARecord(
      this,
      'Alias',
      {
        zone,
        recordName: props.stageName?.toLowerCase(),
        target: route53.RecordTarget.fromAlias(
          new route53Targets.CloudFrontTarget(this.distribution),
        ),
      },
    );
    subDomainRecord.applyRemovalPolicy(props.removalPolicy);

    // if prod then create one for the route
    if (props.stageName === 'prod') {
      const routeSubDomainRecord: route53.ARecord = new route53.ARecord(
        this,
        'AliasRoute',
        {
          zone,
          target: route53.RecordTarget.fromAlias(
            new route53Targets.CloudFrontTarget(this.distribution),
          ),
        },
      );
      routeSubDomainRecord.applyRemovalPolicy(props.removalPolicy);
    }
  }
}
