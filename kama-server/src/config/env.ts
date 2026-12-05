import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { envSchema } from '../validators/env.validators.js';
import type { Env } from '../types/env.type.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const env: Env = envSchema.parse(process.env);

const appConfig = {
  environment: env.NODE_ENV,
  host: env.HOST,
  port: env.PORT,
  apiPrefix: env.API_PREFIX,
};

const authConfig = {
  accessSecret: env.JWT_ACCESS_SECRET,
  refreshSecret: env.JWT_REFRESH_SECRET,
  accessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
  refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  cookieSecret: env.COOKIE_SECRET,
};

const corsConfig = {
  allowedOrigins: [...new Set([
    env.FRONTEND_ORIGIN,
    ...env.CORS_ORIGINS,
    ...(env.NODE_ENV === 'development' ? ['http://localhost:5173', 'http://127.0.0.1:5173'] : []),
  ])],
};

const storageConfig = {
  provider: env.STORAGE_PROVIDER,
  localDirectory: env.STORAGE_LOCAL_DIR,
  bucket: env.STORAGE_BUCKET,
  region: env.STORAGE_REGION,
  accessKey: env.STORAGE_ACCESS_KEY,
  secretKey: env.STORAGE_SECRET_KEY,
};

const loggerConfig = { level: env.LOG_LEVEL };

const swaggerConfig = {
  enabled: env.API_DOCS_ENABLED,
  path: env.API_DOCS_PATH,
};

const emailConfig = {
  provider: env.EMAIL_PROVIDER,
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  user: env.SMTP_USER,
  password: env.SMTP_PASSWORD,
  from: env.SMTP_FROM,
};

const smsConfig = {
  provider: env.SMS_PROVIDER,
  accountSid: env.SMS_ACCOUNT_SID,
  authToken: env.SMS_AUTH_TOKEN,
  from: env.SMS_FROM,
};

export {
  appConfig,
  authConfig,
  corsConfig,
  emailConfig,
  env,
  loggerConfig,
  smsConfig,
  storageConfig,
  swaggerConfig,
};
