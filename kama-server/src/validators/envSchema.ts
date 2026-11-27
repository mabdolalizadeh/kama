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
    JWT_ACCESS_TTL: z
      .string()
      .regex(/^\d+[smhd]$/, 'Use a duration such as 15m or 7d')
      .default('15m'),
    JWT_REFRESH_TTL: z
      .string()
      .regex(/^\d+[smhd]$/, 'Use a duration such as 7d')
      .default('7d'),
    COOKIE_SECRET: z.string().min(32, 'COOKIE_SECRET must be at least 32 characters'),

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

    SMTP_HOST: optionalEnvString,
    SMTP_PORT: positiveInteger(587).refine((port) => port <= 65535, {
      message: 'SMTP_PORT must be between 1 and 65535',
    }),
    SMTP_USER: optionalEnvString,
    SMTP_PASSWORD: optionalEnvString,
    SMTP_FROM: optionalEnvString,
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
  });

export type Env = z.infer<typeof envSchema>;
