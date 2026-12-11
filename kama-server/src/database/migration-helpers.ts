import { DataTypes } from 'sequelize';
import type { QueryInterface } from 'sequelize';

/**
 * Shared column definitions and helpers for migrations (issue S2-BE-02).
 *
 * Migrations are written for PostgreSQL (the project database) but avoid
 * dialect-specific SQL except where the database genuinely differs, so the
 * up/down cycle can also be exercised against an in-memory Postgres in tests.
 */

export const timestamps = (options: { paranoid?: boolean } = {}) => ({
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  ...(options.paranoid
    ? {
        deleted_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      }
    : {}),
});

export type MigrationContext = QueryInterface & { context: QueryInterface };

/**
 * Bridges the two migration signatures used in the codebase.
 *
 * Older migrations (the auth foundation) export `up(queryInterface)`, while
 * newer ones export `up({ context })` (Umzug's `MigrationParams`). The wrapper
 * exposes the query interface directly *and* through a `context` property, so
 * both forms receive a working `QueryInterface`.
 */
export const createMigrationContext = (context: QueryInterface): MigrationContext => {
  const wrapper = new Proxy(context, {
    get(target, property, receiver) {
      if (property === 'context') {
        return receiver;
      }

      return Reflect.get(target, property, receiver);
    },
  });

  return wrapper as MigrationContext;
};

export const isPostgres = (context: QueryInterface): boolean =>
  context.sequelize.getDialect() === 'postgres';

/**
 * Adds database-level check constraints that Sequelize models only enforce in
 * JavaScript. Skipped on dialects without `ALTER TABLE ... ADD CONSTRAINT`.
 */
export const addCheckConstraints = async (
  context: QueryInterface,
  tableName: string,
  constraints: Record<string, string>,
): Promise<void> => {
  if (!isPostgres(context)) {
    return;
  }

  for (const [name, expression] of Object.entries(constraints)) {
    await context.sequelize.query(
      `ALTER TABLE "${tableName}" ADD CONSTRAINT "${name}" CHECK (${expression});`,
    );
  }
};

/**
 * Drops PostgreSQL enum types created by `createTable`.
 *
 * PostgreSQL keeps enum types after the table is dropped, so rollbacks must
 * remove them explicitly to leave a clean database.
 */
export const dropEnumTypes = async (
  context: QueryInterface,
  names: readonly string[],
): Promise<void> => {
  if (!isPostgres(context)) {
    return;
  }

  for (const name of names) {
    await context.sequelize.query(`DROP TYPE IF EXISTS "${name}";`);
  }
};
