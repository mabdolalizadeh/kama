import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import type { Sequelize } from 'sequelize';
import { SequelizeStorage, Umzug } from 'umzug';

import sequelize from '../config/database.config.js';
import { createMigrationContext, type MigrationContext } from './migration-helpers.js';

/**
 * Migration / seeder runner (issue S2-BE-02).
 *
 * Umzug stores executed files in `SequelizeMeta` (migrations) or
 * `SequelizeData` (seeders) and replays files in timestamp order. Files are
 * loaded dynamically so the same runner works from TypeScript sources (`tsx`)
 * and from the compiled `dist` output.
 *
 * Migration modules in this repository use two equivalent signatures:
 * `up(queryInterface)` and `up({ context })`. `createMigrationContext` makes a
 * single object satisfy both, which keeps the runner simple.
 */

const MIGRATION_FILE_PATTERN = /^\d{14}-.+\.(ts|js)$/;

const defaultMigrationsDirectory = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  'migrations',
);
const defaultSeedersDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'seeders');

type MigrationHandler = (argument: unknown) => Promise<void>;

interface MigrationModule {
  up: MigrationHandler;
  down: MigrationHandler;
}

type LoadedMigration = MigrationModule & { name: string };

export interface CreateMigratorOptions {
  database?: Sequelize;
  directory?: string;
  quiet?: boolean;
}

export interface CreateSeederOptions extends CreateMigratorOptions {
  tableName?: string;
}

const loadModules = async (directory: string): Promise<LoadedMigration[]> => {
  const files = (await readdir(directory))
    .filter((file) => MIGRATION_FILE_PATTERN.test(file))
    .sort((left, right) => left.localeCompare(right));

  return Promise.all(
    files.map(async (file) => {
      const module = (await import(
        pathToFileURL(path.join(directory, file)).href
      )) as MigrationModule;

      return { ...module, name: file.replace(/\.(ts|js)$/, '') };
    }),
  );
};

export const createMigrator = async (options: CreateMigratorOptions = {}) => {
  const database = options.database ?? sequelize;
  const directory = options.directory ?? defaultMigrationsDirectory;
  const context = createMigrationContext(database.getQueryInterface());
  const modules = await loadModules(directory);

  const migrations = modules.map((module) => ({
    name: module.name,
    up: () => module.up(context),
    down: () => module.down(context),
  }));

  return new Umzug<MigrationContext>({
    migrations,
    context,
    storage: new SequelizeStorage({ sequelize: database }),
    logger: options.quiet ? undefined : console,
  });
};

export const createSeeder = async (options: CreateSeederOptions = {}) => {
  const database = options.database ?? sequelize;
  const directory = options.directory ?? defaultSeedersDirectory;
  const context = createMigrationContext(database.getQueryInterface());
  const modules = await loadModules(directory);

  const seeders = modules.map((module) => ({
    name: module.name,
    up: () => module.up(context),
    down: () => module.down(context),
  }));

  return new Umzug<MigrationContext>({
    migrations: seeders,
    context,
    storage: new SequelizeStorage({
      sequelize: database,
      tableName: options.tableName ?? 'SequelizeData',
    }),
    logger: options.quiet ? undefined : console,
  });
};
