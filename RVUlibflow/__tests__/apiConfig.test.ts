import { resolveApiBaseUrl } from '../src/config/apiConfig';

describe('apiConfig', () => {
  it('uses the host from the Metro script URL in development', () => {
    expect(
      resolveApiBaseUrl('http://192.168.1.42:8081/index.bundle?platform=android'),
    ).toBe('http://192.168.1.42:3000/api');
  });

  it('normalizes explicit overrides by trimming trailing slashes', () => {
    expect(resolveApiBaseUrl(undefined, 'https://api.example.com/api/')).toBe(
      'https://api.example.com/api',
    );
  });
});
