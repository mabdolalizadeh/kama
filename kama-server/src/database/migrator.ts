import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import type { QueryInterface, Sequelize } from 'sequelize';
import { SequelizeStorage, Umzug } from 'umzug';

import sequelize from '../config/database.config.js';

/**
 * Migration runner (issue S2-BE-02).
 *
 * Umzug stores applied migrations in `SequelizeMeta` and replays migration
 * files in timestamp order. Files are loaded dynamically so the same runner
 * works from TypeScript sources (`tsx`) and from the compiled `dist` output.
 */

const MIGRATION_FILE_PATTERN = /^\d{14}-.+\.(ts|js)$/;

const defaultDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');

interface MigrationModule {
  up: (params: { context: QueryInterface }) => Promise<void>;
  down: (params: { context: QueryInterface }) => Promise<void>;
}

export interface CreateMigratorOptions {
  database?: Sequelize;
  directory?: string;
  quiet?: boolean;
}

export const createMigrator = async (options: CreateMigratorOptions = {}) => {
  const database = options.database ?? sequelize;
  const directory = options.directory ?? defaultDirectory;

  const files = (await readdir(directory))
    .filter((file) => MIGRATION_FILE_PATTERN.test(file))
    .sort((left, right) => left.localeCompare(right));

  const migrations = await Promise.all(
    files.map(async (file) => {
      const module = (await import(
        pathToFileURL(path.join(directory, file)).href
      )) as MigrationModule;

      return {
        name: file.replace(/\.(ts|js)$/, ''),
        up: module.up,
        down: module.down,
      };
    }),
  );

  return new Umzug<QueryInterface>({
    migrations,
    context: database.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize: database }),
    logger: options.quiet ? undefined : console,
  });
};
