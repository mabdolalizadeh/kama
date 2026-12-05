# Database migrations (S2-BE-02)

The schema is versioned with [Umzug](https://github.com/sequelize/umzug), the
migration runner maintained by the Sequelize team. Umzug fits the project's
ESM + TypeScript setup, which `sequelize-cli` does not support cleanly.

## Layout

```
kama-server/src/database/
├── migrate.ts                 # CLI entry point
├── migrator.ts                # Umzug instance + migration loader
├── migration-helpers.ts       # shared column/constraint helpers
└── migrations/
    ├── 20261205000001-create-role.ts
    ├── 20261205000002-create-permission.ts
    ├── 20261205000003-create-user.ts
    ├── 20261205000004-create-district.ts
    ├── 20261205000005-create-school-level.ts
    ├── 20261205000006-create-facility.ts
    ├── 20261205000007-create-school.ts
    ├── 20261205000008-create-school-level-mapping.ts
    └── 20261205000009-create-school-facility.ts
```

Files are applied in filename order. Applied migrations are recorded in the
`SequelizeMeta` table, so running `up` twice only applies new files.

## Commands

```sh
# from the repository root
npm run db:migrate --workspace=kama-server          # apply pending migrations
npm run db:migrate:status --workspace=kama-server   # show applied / pending
npm run db:migrate:undo --workspace=kama-server     # revert the latest migration
npm run db:migrate:undo:all --workspace=kama-server # revert everything
```

The runner reads the same environment variables as the server (`DB_NAME`,
`DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_SSL`, ...). It can also be
executed directly:

```sh
cd kama-server
npx tsx src/database/migrate.ts up
```

## What the migrations create

| Order | Table                | Notes                                        |
| ----- | -------------------- | -------------------------------------------- |
| 1     | `Role`               | unique role name                             |
| 2     | `Permission`         | unique permission key                        |
| 3     | `User`               | unique email/phone, status enum, soft delete |
| 4     | `District`           | unique `(province, city, code)`              |
| 5     | `SchoolLevel`        | unique level code, ordered by `sort_order`   |
| 6     | `Facility`           | unique facility slug                         |
| 7     | `School`             | unique slug, district FK, enums, soft delete |
| 8     | `SchoolLevelMapping` | composite PK, cascading FKs                  |
| 9     | `SchoolFacility`     | composite PK, cascading FKs                  |

Database-level constraints added on top of the model rules:

- `District.code >= 0`
- `SchoolLevel.sort_order >= 0`
- `School.latitude BETWEEN -90 AND 90`
- `School.longitude BETWEEN -180 AND 180`
- tuition amounts are non-negative and `tuition_min <= tuition_max`

Indexes mirror the models: district lookups, school status, school
type/gender pairs, facility category, level ordering and join-table reverse
lookups.

## Rollback

Every migration implements `down`. PostgreSQL keeps enum types after a table is
dropped, so `down` also drops the generated enum types explicitly
(`enum_User_status`, `enum_School_school_type`, `enum_School_gender`,
`enum_School_status`). Rolling back all migrations leaves only `SequelizeMeta`.

## Tests

`kama-server/tests/integration/database/migrations.test.ts` runs the real
migrations against an in-memory PostgreSQL-compatible database (`pg-mem`) and
asserts that:

1. all nine migrations apply to a clean database,
2. rolling back to zero removes every table (only `SequelizeMeta` remains),
3. migrations can be re-applied after a full rollback,
4. `down` reverts exactly the latest migration.

This is why no PostgreSQL server is needed in CI for these checks; the same SQL
is exercised through Sequelize's Postgres dialect.

## Adding a migration

1. Create `src/database/migrations/<timestamp>-<action>.ts`.
2. Export `up` and `down` functions that receive `{ context }` (a
   `QueryInterface`).
3. Use snake_case column names (`underscored: true` on every model).
4. Drop PostgreSQL enum types in `down` if the migration creates them.
5. Run `npm run db:migrate:status --workspace=kama-server` and
   `npm run db:migrate --workspace=kama-server`.

New migrations must be additive and reversible; never edit a migration that has
already been applied to a shared database.
