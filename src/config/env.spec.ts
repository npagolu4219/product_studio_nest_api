import { validateEnv } from './env';

describe('validateEnv', () => {
  it('applies defaults and treats empty values as unset', () => {
    const env = validateEnv({ DB_USER: '', CORS_ORIGINS: 'http://a.test, http://b.test' });
    expect(env.PORT).toBe(8041);
    expect(env.DB_USER).toBeUndefined();
    expect(env.DB_SSL).toBe(false);
    expect(env.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
  });

  it('refuses dev auth in production', () => {
    expect(() => validateEnv({ NODE_ENV: 'production', AUTH_MODE: 'dev' })).toThrow(/AUTH_MODE=dev/);
  });

  it('allows dev auth in production only with the explicit demo override', () => {
    expect(() => validateEnv({ NODE_ENV: 'production', AUTH_MODE: 'dev', ALLOW_DEV_AUTH_IN_PRODUCTION: 'false' })).toThrow(/AUTH_MODE=dev/);
    const env = validateEnv({ NODE_ENV: 'production', AUTH_MODE: 'dev', ALLOW_DEV_AUTH_IN_PRODUCTION: 'true' });
    expect(env.ALLOW_DEV_AUTH_IN_PRODUCTION).toBe(true);
  });

  it('refuses the not-yet-ported AAVA auth mode', () => {
    expect(() => validateEnv({ AUTH_MODE: 'aava' })).toThrow(/not available yet/);
  });

  it('lists every bad setting', () => {
    expect(() => validateEnv({ PORT: 'abc', DB_SSL: 'maybe' })).toThrow(/PORT[\s\S]*DB_SSL|DB_SSL[\s\S]*PORT/);
  });
});
