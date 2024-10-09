import { getHeaders } from './headers';

describe('headers', () => {
  describe('get-headers', () => {
    it('should return the additional cors headers in dev', () => {
      expect(getHeaders('develop')).toMatchSnapshot();
    });

    it('should return the standard headers only in staging', () => {
      expect(getHeaders('staging')).toMatchSnapshot();
    });

    it('should return the standard headers only in prod', () => {
      expect(getHeaders('prod')).toMatchSnapshot();
    });

    it('should return the additional cors headers for ephemeral environments', () => {
      expect(getHeaders('pr-123')).toMatchSnapshot();
    });
  });
});
