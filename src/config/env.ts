import { z } from 'zod';

/** Empty strings in .env ("DB_USER=") mean "not set". */
const optional = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() ? v.trim() : undefined));

const bool = z
  .enum(['true', 'false'])
  .default('false')
  .transform((v) => v === 'true');

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(8041),
    /** Where the API is reachable from outside, e.g. https://product-studio-nest-api.vercel.app. Used in logs. */
    PUBLIC_URL: z
      .string()
      .optional()
      .transform((v) => (v && v.trim() ? v.trim().replace(/\/+$/, '') : undefined))
      .pipe(z.url({ protocol: /^https?$/ }).optional()),

    DB_HOST: z.string().default('localhost'),
    DB_PORT: z.coerce.number().int().positive().default(5432),
    DB_NAME: z.string().default('prodstudio_nest_dev'),
    DB_USER: optional,
    DB_PASSWORD: optional,
    DB_SSL: bool,
    DB_POOL_MAX: z.coerce.number().int().positive().default(10),

    AUTH_MODE: z.enum(['dev', 'aava']).default('dev'),
    /** Demo deployments only: lets AUTH_MODE=dev run with NODE_ENV=production. Anyone can then act as any user. */
    ALLOW_DEV_AUTH_IN_PRODUCTION: bool,
    DEV_USER_EMAIL: optional,
    /** Workspace (studio.tenants.slug) callers belong to in dev mode. Real sign-in will carry the tenant. */
    DEV_TENANT_SLUG: z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/).default('demo'),

    CORS_ORIGINS: z
      .string()
      .default('')
      .transform((s) =>
        s
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean)
      )
  })
  .superRefine((env, ctx) => {
    if (env.AUTH_MODE === 'dev' && env.NODE_ENV === 'production' && !env.ALLOW_DEV_AUTH_IN_PRODUCTION) {
      ctx.addIssue({
        code: 'custom',
        path: ['AUTH_MODE'],
        message:
          'AUTH_MODE=dev trusts a request header for identity and is refused when NODE_ENV=production. ' +
          'For a demo deployment with sample data only, set ALLOW_DEV_AUTH_IN_PRODUCTION=true.'
      });
    }
    if (env.AUTH_MODE === 'aava') {
      ctx.addIssue({
        code: 'custom',
        path: ['AUTH_MODE'],
        message: 'AUTH_MODE=aava is not available yet: the AAVA token decryption (UserDetailsDecryptor in aava-core-java-starter) has not been ported. See docs/ANALYSIS.md.'
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

/** Used by ConfigModule: fails startup with a readable list of every bad setting. */
export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  - ${i.path.join('.') || '(env)'}: ${i.message}`);
    throw new Error(`Invalid configuration:\n${lines.join('\n')}`);
  }
  return result.data;
}
