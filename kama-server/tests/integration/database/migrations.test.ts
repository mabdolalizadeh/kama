import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'kama_test';
process.env.DB_USER = 'kama_test';
process.env.DB_PASSWORD = 'kama_test';
process.env.JWT_ACCESS_SECRET = 'a'.repeat(32);
process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
process.env.COOKIE_SECRET = 'c'.repeat(32);

const { newDb } = await import('pg-mem');
const { Sequelize, DataTypes } = await import('sequelize');
const { createMigrator } = await import('../../../src/database/migrator.js');

const EXPECTED_TABLES = [
  'AuditLog',
  'District',
  'EvaluationCategory',
  'EvaluationCriterion',
  'EvaluationScore',
  'Facility',
  'School',
  'SchoolClaim',
  'SchoolClaimDecision',
  'SchoolEvaluation',
  'SchoolFacility',
  'SchoolLevel',
  'SchoolLevelMapping',
  'SchoolMedia',
  'SchoolReview',
  'auth_tokens',
  'permissions',
  'role_permissions',
  'roles',
  'user_roles',
  'users',
];

const MIGRATION_COUNT = 14;

const sortTables = (tables: string[]): string[] =>
  [...tables].sort((left, right) => left.localeCompare(right));

const createTestDatabase = (): InstanceType<typeof Sequelize> => {
  const memory = newDb({ autoCreateForeignKeyIndices: true });
  const dialectModule = memory.adapters.createPg();

  const database = new Sequelize({
    dialect: 'postgres',
    dialectModule,
    logging: false,
  });

  // pg-mem cannot answer Sequelize's pg_enum introspection query, and it does
  // not support the plpgsql `DO` block Sequelize uses to create enum types.
  // This shim reproduces the same effect with plain `CREATE TYPE`; every other
  // statement runs unchanged, so the migration SQL is still what is tested.
  const queryInterface = database.getQueryInterface() as unknown as {
    ensureEnums: (
      tableName: string,
      attributes: Record<string, { type?: unknown; field?: string }>,
    ) => Promise<void>;
  };

  queryInterface.ensureEnums = async (tableName, attributes) => {
    for (const [key, attribute] of Object.entries(attributes)) {
      if (!(attribute.type instanceof DataTypes.ENUM)) {
        continue;
      }

      const name = `enum_${tableName}_${attribute.field ?? key}`;
      const values = attribute.type.values
        .map((value: string) => `'${value.replace(/'/g, "''")}'`)
        .join(', ');

      await database.query(`CREATE TYPE "${name}" AS ENUM (${values});`);
    }
  };

  return database;
};

const tableNames = async (database: InstanceType<typeof Sequelize>): Promise<string[]> => {
  const tables = await database.getQueryInterface().showAllTables();

  return tables
    .map((table) => (typeof table === 'string' ? table : table.tableName))
    .sort((left, right) => left.localeCompare(right));
};

describe('database migrations', () => {
  let database: InstanceType<typeof Sequelize> | undefined;

  afterEach(async () => {
    await database?.close();
    database = undefined;
  });

  it('applies all migrations to a clean database', async () => {
    database = createTestDatabase();
    const migrator = await createMigrator({ database, quiet: true });

    const applied = await migrator.up();

    assert.equal(applied.length, MIGRATION_COUNT);
    assert.deepEqual(await tableNames(database), sortTables([...EXPECTED_TABLES, 'SequelizeMeta']));
  });

  it('rolls back every migration and migrates a clean database again', async () => {
    database = createTestDatabase();
    const migrator = await createMigrator({ database, quiet: true });

    await migrator.up();
    const reverted = await migrator.down({ to: 0 });

    assert.equal(reverted.length, MIGRATION_COUNT);
    assert.deepEqual(await tableNames(database), ['SequelizeMeta']);

    // pg-mem keeps inline UNIQUE constraint names after dropTable, so a fresh
    // in-memory database is used for the second run. Real PostgreSQL drops
    // those constraints together with the table.
    await database.close();
    database = createTestDatabase();

    const freshMigrator = await createMigrator({ database, quiet: true });
    const reapplied = await freshMigrator.up();

    assert.equal(reapplied.length, MIGRATION_COUNT);
  });

  it('enforces unique slugs, enums and check constraints', async () => {
    database = createTestDatabase();
    const migrator = await createMigrator({ database, quiet: true });

    await migrator.up();

    const districtId = '11111111-1111-1111-1111-111111111111';

    await database.query(
      `INSERT INTO "District" ("id", "province", "city", "code", "name", "created_at", "updated_at")
       VALUES ('${districtId}', 'Tehran', 'Tehran', 1, 'District 1', NOW(), NOW())`,
    );

    const insertSchool = (
      id: string,
      slug: string,
      options: {
        schoolType?: string;
        latitude?: number;
        tuitionMin?: number;
        tuitionMax?: number;
      } = {},
    ) =>
      database!.query(
        `INSERT INTO "School"
           ("id", "name", "slug", "school_type", "gender", "district_id", "address",
            "latitude", "longitude", "tuition_min", "tuition_max", "created_at", "updated_at")
         VALUES
           ('${id}', 'School', '${slug}', '${options.schoolType ?? 'private'}', 'mixed',
            '${districtId}', 'Address', ${options.latitude ?? 35.7}, 51.4,
            ${options.tuitionMin ?? 'NULL'}, ${options.tuitionMax ?? 'NULL'}, NOW(), NOW())`,
      );

    await insertSchool('22222222-2222-2222-2222-222222222222', 'valid-school');

    await assert.rejects(() =>
      insertSchool('33333333-3333-3333-3333-333333333333', 'valid-school'),
    );

    await assert.rejects(() =>
      insertSchool('44444444-4444-4444-4444-444444444444', 'bad-enum', {
        schoolType: 'unknown',
      }),
    );

    await assert.rejects(() =>
      insertSchool('55555555-5555-5555-5555-555555555555', 'bad-tuition', {
        tuitionMin: 200,
        tuitionMax: 100,
      }),
    );

    await assert.rejects(() =>
      insertSchool('66666666-6666-6666-6666-666666666666', 'bad-latitude', {
        latitude: 100,
      }),
    );
  });
  it('rolls back the most recent migration only', async () => {
    database = createTestDatabase();
    const migrator = await createMigrator({ database, quiet: true });

    await migrator.up();
    const reverted = await migrator.down();

    assert.deepEqual(
      reverted.map((migration) => migration.name),
      ['20261216000005-create-audit-logs'],
    );
  });
});
