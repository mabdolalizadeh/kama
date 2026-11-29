import { Sequelize, type Options } from 'sequelize';
import { fileURLToPath } from 'node:url';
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

export const migrationConfig = {
  migrationsDirectory: fileURLToPath(new URL('../database/migrations/', import.meta.url)),
  seedersDirectory: fileURLToPath(new URL('../database/seeders/', import.meta.url)),
  metadataTable: 'SequelizeMeta',
  seederMetadataTable: 'SequelizeData',
};

export async function runMigrations(): Promise<void> {
  const { Umzug, SequelizeStorage } = await import('umzug');
  const migrator = new Umzug({
    migrations: {
      glob: `${migrationConfig.migrationsDirectory}/*.{js,ts}`,
      resolve: ({ name, path: migrationPath, context }) => {
        if (!migrationPath) throw new Error(`Cannot resolve migration ${name}`);
        return {
          name,
          up: async () => (await import(migrationPath)).up(context),
          down: async () => (await import(migrationPath)).down(context),
        };
      },
    },
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize, tableName: migrationConfig.metadataTable }),
    logger: console,
  });

  await migrator.up();
}

export async function runSeeders(): Promise<void> {
  const { Umzug, SequelizeStorage } = await import('umzug');
  const seeder = new Umzug({
    migrations: {
      glob: `${migrationConfig.seedersDirectory}/*.{js,ts}`,
      resolve: ({ name, path: seederPath, context }) => {
        if (!seederPath) throw new Error(`Cannot resolve seeder ${name}`);
        return {
          name,
          up: async () => (await import(seederPath)).up(context),
          down: async () => (await import(seederPath)).down(context),
        };
      },
    },
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize, tableName: migrationConfig.seederMetadataTable }),
    logger: console,
  });

  await seeder.up();
}

export async function rollbackMigration(): Promise<void> {
  const { Umzug, SequelizeStorage } = await import('umzug');
  const migrator = new Umzug({
    migrations: {
      glob: `${migrationConfig.migrationsDirectory}/*.{js,ts}`,
      resolve: ({ name, path: migrationPath, context }) => {
        if (!migrationPath) throw new Error(`Cannot resolve migration ${name}`);
        return {
          name,
          up: async () => (await import(migrationPath)).up(context),
          down: async () => (await import(migrationPath)).down(context),
        };
      },
    },
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize, tableName: migrationConfig.metadataTable }),
    logger: console,
  });

  await migrator.down();
}

export default sequelize;
