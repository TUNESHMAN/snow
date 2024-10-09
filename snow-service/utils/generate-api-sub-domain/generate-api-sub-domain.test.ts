import { generateApiSubDomain } from './generate-api-sub-domain';

describe('generateApiSubDomain', () => {
  it('should generate the correct api sub domain for prod', () => {
    // arrange / act
    const domainName = generateApiSubDomain('prod', 'snow.leightonlabs.com');
    // assert
    expect(domainName).toEqual('api.snow.leightonlabs.com');
  });

  it('should generate the correct api sub domain for staging', () => {
    // arrange / act
    const domainName = generateApiSubDomain(
      'staging',
      'snow.leightonlabs.com',
    );
    // assert
    expect(domainName).toEqual('api-staging.snow.leightonlabs.com');
  });

  it('should generate the correct api sub domain for test', () => {
    // arrange / act
    const domainName = generateApiSubDomain('test', 'snow.leightonlabs.com');
    // assert
    expect(domainName).toEqual('api-test.snow.leightonlabs.com');
  });

  it('should generate the correct api sub domain for develop', () => {
    // arrange / act
    const domainName = generateApiSubDomain(
      'develop',
      'snow.leightonlabs.com',
    );
    // assert
    expect(domainName).toEqual('api-develop.snow.leightonlabs.com');
  });

  it('should generate the correct api sub domain for ephemeral environments', () => {
    // arrange / act
    const domainName = generateApiSubDomain(
      'pr-123',
      'snow.leightonlabs.com',
    );
    // assert
    expect(domainName).toEqual('api-pr-123.snow.leightonlabs.com');
  });
});
