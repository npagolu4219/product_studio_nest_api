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

    // ── AI (see docs/AI_INTEGRATION.md). Names match the Java service and the agent fabric service. ──
    /** off = no AI (the app keeps its built-in replies); fabric = agent fabric /query; agent = a named platform agent. */
    AI_PROVIDER: z.enum(['off', 'fabric', 'agent']).default('off'),
    /** Sent as Authorization to the AAVA services when the caller's own token isn't available (dev). Secret. */
    AAVA_AUTH_TOKEN: optional,
    AAVA_REALM_ID: z.string().default('1'),
    AI_TIMEOUT_MS: z.coerce.number().int().min(1000).max(300000).default(60000),

    // Agent fabric service (aava-core-platform-agent-fabric-service): POST {base}/fabric/agent/v1/query
    AGENT_FABRIC_BASE_URL: optional,
    AGENT_FABRIC_SERVICE_PROVIDER: z.enum(['ai-gateway', 'azure', 'bedrock', 'gcp']).default('ai-gateway'),
    AGENT_FABRIC_MODEL: optional,
    AGENT_FABRIC_USE_CASE: z.string().default('product-studio-chat'),
    AGENT_FABRIC_TEMPERATURE: z.coerce.number().min(0).max(1).default(0.3),
    AGENT_FABRIC_MAX_TOKENS: z.coerce.number().int().min(1).max(8192).default(1500),
    AGENT_FABRIC_GUARDRAILS: bool,
    /** Azure OpenAI, only for AGENT_FABRIC_SERVICE_PROVIDER=azure. Leave the key empty for passwordless auth. */
    AZURE_OPENAI_ENDPOINT: optional,
    AZURE_OPENAI_DEPLOYMENT: optional,
    AZURE_OPENAI_API_VERSION: z.string().default('2025-01-01-preview'),
    AZURE_OPENAI_API_KEY: optional,

    // Retrieval (RAG) through the agent fabric's rag_service: answers grounded in documents in Chroma or Qdrant.
    AGENT_FABRIC_RAG_ENABLED: bool,
    /** HYBRID = documents plus the model's own knowledge; STRICT = only the documents. */
    AGENT_FABRIC_RAG_MODE: z.enum(['HYBRID', 'STRICT']).default('HYBRID'),
    AGENT_FABRIC_RAG_TOP_K: z.coerce.number().int().min(1).max(20).default(5),
    AGENT_FABRIC_VECTORSTORE: z.enum(['chroma', 'qdrant']).default('chroma'),
    AGENT_FABRIC_VECTORSTORE_HOST: optional,
    AGENT_FABRIC_VECTORSTORE_PORT: optional,
    /** Collections searched for every project that doesn't have its own (comma-separated). */
    AGENT_FABRIC_RAG_COLLECTIONS: z
      .string()
      .default('')
      .transform((s) => s.split(',').map((c) => c.trim()).filter(Boolean)),
    /** Embedding model the collections were indexed with (must match, or search returns nonsense). */
    AGENT_FABRIC_EMBEDDING_MODEL: optional,
    AGENT_FABRIC_EMBEDDING_DEPLOYMENT: optional,
    /** Azure only; default to the chat model's endpoint. Leave the key empty for passwordless auth. */
    AZURE_OPENAI_EMBEDDING_ENDPOINT: optional,
    AZURE_OPENAI_EMBEDDING_API_VERSION: z.string().default('2023-05-15'),
    AZURE_OPENAI_EMBEDDING_API_KEY: optional,

    // Platform agents (same settings as aava-prodstudio-java-api-service)
    AGENT_SVC_BASE_URL: optional,
    PLATFORM_AGENT_SVC_BASE_URL: optional,
    USE_PYTHON_SERVICE: bool,
    AGENT_EXECUTE_ENDPOINT: z.string().default('/agents/execute'),
    AGENT_EXECUTE_ENDPOINT_PYTHON: z.string().default('/agent/v2/run'),
    /** The platform agent that answers chat (no Java equivalent: Java has no free chat). */
    CHAT_AGENT_NAME: optional,
    /** Input variable the chat agent reads the conversation from. */
    CHAT_AGENT_INPUT_KEY: z.string().default('user_input'),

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
    if (env.AI_PROVIDER === 'fabric') {
      if (!env.AGENT_FABRIC_BASE_URL) ctx.addIssue({ code: 'custom', path: ['AGENT_FABRIC_BASE_URL'], message: 'Required when AI_PROVIDER=fabric' });
      if (!env.AGENT_FABRIC_MODEL) ctx.addIssue({ code: 'custom', path: ['AGENT_FABRIC_MODEL'], message: 'Required when AI_PROVIDER=fabric' });
      if (env.AGENT_FABRIC_SERVICE_PROVIDER === 'azure' && (!env.AZURE_OPENAI_ENDPOINT || !env.AZURE_OPENAI_DEPLOYMENT)) {
        ctx.addIssue({ code: 'custom', path: ['AZURE_OPENAI_ENDPOINT'], message: 'AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_DEPLOYMENT are required for the azure provider' });
      }
      if (env.AGENT_FABRIC_RAG_ENABLED) {
        for (const k of ['AGENT_FABRIC_VECTORSTORE_HOST', 'AGENT_FABRIC_EMBEDDING_MODEL', 'AGENT_FABRIC_EMBEDDING_DEPLOYMENT'] as const) {
          if (!env[k]) ctx.addIssue({ code: 'custom', path: [k], message: 'Required when AGENT_FABRIC_RAG_ENABLED=true' });
        }
      }
      if (env.AGENT_FABRIC_SERVICE_PROVIDER === 'bedrock' || env.AGENT_FABRIC_SERVICE_PROVIDER === 'gcp') {
        ctx.addIssue({ code: 'custom', path: ['AGENT_FABRIC_SERVICE_PROVIDER'], message: 'bedrock and gcp are not wired up yet; use ai-gateway or azure' });
      }
    }
    if (env.AI_PROVIDER === 'agent') {
      if (!env.AGENT_SVC_BASE_URL) ctx.addIssue({ code: 'custom', path: ['AGENT_SVC_BASE_URL'], message: 'Required when AI_PROVIDER=agent' });
      if (!env.CHAT_AGENT_NAME) ctx.addIssue({ code: 'custom', path: ['CHAT_AGENT_NAME'], message: 'Required when AI_PROVIDER=agent' });
      if (env.USE_PYTHON_SERVICE && !env.PLATFORM_AGENT_SVC_BASE_URL) {
        ctx.addIssue({ code: 'custom', path: ['PLATFORM_AGENT_SVC_BASE_URL'], message: 'Required when USE_PYTHON_SERVICE=true' });
      }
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
