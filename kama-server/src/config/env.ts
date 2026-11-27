import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { envSchema, type Env } from '../validators/envSchema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const env: Env = envSchema.parse(process.env);

export { env };