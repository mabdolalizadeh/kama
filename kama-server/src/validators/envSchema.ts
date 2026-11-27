import { z } from 'zod';

const envBoolean = (defaultValue: boolean) =>
  z
    .enum(['true', 'false'])
    .default(defaultValue ? 'true' : 'false')
    .transform((value) => value === 'true');

const optionalEnvString = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().trim().optional(),
);

const positiveInteger = (defaultValue: number) =>
  z.coerce.number().int().positive().default(defaultValue);

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    HOST: z.string().trim().min(1).default('127.0.0.1'),
    PORT: positiveInteger(3000).refine((port) => port <= 65535, {
      message: 'PORT must be between 1 and 65535',
    }),
    API_PREFIX: z.string().startsWith('/').default('/api'),

    DB_DIALECT: z.literal('postgres').default('postgres'),
    DB_HOST: z.string().trim().min(1).default('127.0.0.1'),
    DB_PORT: positiveInteger(5432).refine((port) => port <= 65535, {
      message: 'DB_PORT must be between 1 and 65535',
    }),
    DB_NAME: z.string().trim().min(1, 'DB_NAME is required'),
    DB_USER: z.string().trim().min(1, 'DB_USER is required'),
    DB_PASSWORD: z.string(),
    DB_SSL: envBoolean(false),
    DB_POOL_MAX: positiveInteger(10),
    DB_POOL_MIN: z.coerce.number().int().nonnegative().default(0),
    DB_POOL_ACQUIRE_MS: positiveInteger(30000),
    DB_POOL_IDLE_MS: positiveInteger(10000),
    DATABASE_URL: z.preprocess(
      (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
      z.string().url().optional(),
    ),

    JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
    JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
    JWT_ACCESS_EXPIRES_IN: z
      .string()
      .regex(/^\d+[smhd]$/, 'Use a duration such as 15m or 7d')
      .default('15m'),
    JWT_REFRESH_EXPIRES_IN: z
      .string()
      .regex(/^\d+[smhd]$/, 'Use a duration such as 7d')
      .default('7d'),
    COOKIE_SECRET: z.string().min(32, 'COOKIE_SECRET must be at least 32 characters'),

    FRONTEND_ORIGIN: z.string().url().default('http://localhost:5173'),
    CORS_ORIGINS: z
      .string()
      .default('http://localhost:5173')
      .transform((origins) =>
        origins
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      )
      .pipe(z.array(z.string().url())),
    TRUST_PROXY: envBoolean(false),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    RATE_LIMIT_WINDOW_MS: positiveInteger(900000),
    RATE_LIMIT_MAX_REQUESTS: positiveInteger(100),
    API_DOCS_ENABLED: envBoolean(true),
    API_DOCS_PATH: z.string().startsWith('/').default('/api-docs'),

    STORAGE_PROVIDER: z.enum(['local', 's3']).default('local'),
    STORAGE_LOCAL_DIR: z.string().trim().min(1).default('uploads'),
    STORAGE_BUCKET: optionalEnvString,
    STORAGE_REGION: optionalEnvString,
    STORAGE_ACCESS_KEY: optionalEnvString,
    STORAGE_SECRET_KEY: optionalEnvString,
    REDIS_URL: z.preprocess(
      (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
      z.string().url().optional(),
    ),

    EMAIL_PROVIDER: z.enum(['none', 'smtp']).default('none'),
    SMTP_HOST: optionalEnvString,
    SMTP_PORT: positiveInteger(587).refine((port) => port <= 65535, {
      message: 'SMTP_PORT must be between 1 and 65535',
    }),
    SMTP_USER: optionalEnvString,
    SMTP_PASSWORD: optionalEnvString,
    SMTP_FROM: optionalEnvString,
    SMS_PROVIDER: z.enum(['none', 'twilio']).default('none'),
    SMS_ACCOUNT_SID: optionalEnvString,
    SMS_AUTH_TOKEN: optionalEnvString,
    SMS_FROM: optionalEnvString,
  })
  .superRefine((env, context) => {
    if (env.DB_POOL_MIN > env.DB_POOL_MAX) {
      context.addIssue({
        code: 'custom',
        path: ['DB_POOL_MIN'],
        message: 'DB_POOL_MIN cannot exceed DB_POOL_MAX',
      });
    }

    if (env.SMTP_HOST && !env.SMTP_FROM) {
      context.addIssue({
        code: 'custom',
        path: ['SMTP_FROM'],
        message: 'SMTP_FROM is required when SMTP_HOST is configured',
      });
    }

    if (env.EMAIL_PROVIDER === 'smtp' && !env.SMTP_HOST) {
      context.addIssue({
        code: 'custom',
        path: ['SMTP_HOST'],
        message: 'SMTP_HOST is required when EMAIL_PROVIDER is smtp',
      });
    }

    if (env.STORAGE_PROVIDER === 's3') {
      for (const key of [
        'STORAGE_BUCKET',
        'STORAGE_REGION',
        'STORAGE_ACCESS_KEY',
        'STORAGE_SECRET_KEY',
      ] as const) {
        if (!env[key]) {
          context.addIssue({
            code: 'custom',
            path: [key],
            message: `${key} is required when STORAGE_PROVIDER is s3`,
          });
        }
      }
    }

    if (env.SMS_PROVIDER === 'twilio') {
      for (const key of ['SMS_ACCOUNT_SID', 'SMS_AUTH_TOKEN', 'SMS_FROM'] as const) {
        if (!env[key]) {
          context.addIssue({
            code: 'custom',
            path: [key],
            message: `${key} is required when SMS_PROVIDER is twilio`,
          });
        }
      }
    }
  });

export type Env = z.infer<typeof envSchema>;
