import { Sequelize, type Options } from 'sequelize';
import { env } from './env.js';

const options: Options = {
  dialect: env.DB_DIALECT,
  host: env.DB_HOST,
  port: env.DB_PORT,
  define: { underscored: true },
  dialectOptions: env.DB_SSL ? { ssl: true } : undefined,
  pool: {
    max: env.DB_POOL_MAX,
    min: env.DB_POOL_MIN,
    acquire: env.DB_POOL_ACQUIRE_MS,
    idle: env.DB_POOL_IDLE_MS,
  },
  logging: env.NODE_ENV === 'development' ? console.log : false,
};

export const sequelize = env.DATABASE_URL
  ? new Sequelize(env.DATABASE_URL, options)
  : new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, options);

export default sequelize;
