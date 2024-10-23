import { generateApiSubDomain } from './generate-api-sub-domain';

describe('generateApiSubDomain', () => {
  it('should generate the correct api sub domain for prod', () => {
    // arrange / act
    const domainName = generateApiSubDomain('prod');
    // assert
    expect(domainName).toEqual('api.app.snow.leightonlabs.com');
  });

  it('should generate the correct api sub domain for staging', () => {
    // arrange / act
    const domainName = generateApiSubDomain(
      'staging',
    );
    // assert
    expect(domainName).toEqual('api.staging.snow.leightonlabs.com');
  });

  it('should generate the correct api sub domain for test', () => {
    // arrange / act
    const domainName = generateApiSubDomain('test');
    // assert
    expect(domainName).toEqual('api.test.snow.leightonlabs.com');
  });

  it('should generate the correct api sub domain for develop', () => {
    // arrange / act
    const domainName = generateApiSubDomain(
      'develop',
    );
    // assert
    expect(domainName).toEqual('api.develop.snow.leightonlabs.com');
  });

  it('should generate the correct api sub domain for ephemeral environments', () => {
    // arrange / act
    const domainName = generateApiSubDomain(
      'pr-123',
    );
    // assert
    expect(domainName).toEqual('api-pr-123.develop.snow.leightonlabs.com');
  });
});
