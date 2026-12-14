# Database migrations (S2-BE-02)

The schema is versioned with [Umzug](https://github.com/sequelize/umzug), the
migration runner maintained by the Sequelize team. Umzug fits the project's
ESM + TypeScript setup, which `sequelize-cli` does not support cleanly.

## Layout

```
kama-server/src/database/
├── migrate.ts                 # CLI entry point
├── migrator.ts                # Umzug instances (migrations + seeders)
├── migration-helpers.ts       # shared column/constraint helpers
├── migrations/
│   ├── 20261129000100-create-auth-tables.ts
│   ├── 20261205000004-create-district.ts
│   ├── 20261205000005-create-school-level.ts
│   ├── 20261205000006-create-facility.ts
│   ├── 20261205000007-create-school.ts
│   ├── 20261205000008-create-school-level-mapping.ts
│   ├── 20261205000009-create-school-facility.ts
│   ├── 20261205000010-add-school-publication.ts
│   └── 20261205000011-create-school-media.ts
└── seeders/
    ├── 20261129000100-default-roles-permissions.ts
    ├── 20261205000010-seed-school-reference-data.ts
    └── 20261205000011-seed-sample-schools.ts
```

The auth tables (`users`, `roles`, `permissions`, `user_roles`,
`role_permissions`, `auth_tokens`) keep the lowercase names used by the
authentication foundation. School entities use PascalCase table names.

> If a local database was created with the temporary duplicate auth migrations
> that were removed during the merge, drop and recreate it before running the
> current migrations.

The runner accepts both `up(queryInterface)` (auth foundation) and
`up({ context })` (school migrations) signatures.

Files are applied in filename order. Applied migrations are recorded in the
`SequelizeMeta` table, so running `up` twice only applies new files.

## Commands

```sh
# from the repository root
npm run db:migrate --workspace=kama-server          # apply pending migrations
npm run db:migrate:status --workspace=kama-server   # show applied / pending
npm run db:migrate:undo --workspace=kama-server     # revert the latest migration
npm run db:migrate:undo:all --workspace=kama-server # revert everything
npm run db:seed --workspace=kama-server             # run pending seeders
npm run db:seed:undo --workspace=kama-server        # revert the latest seeder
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
| 1     | `users`              | unique email/phone, status enum, soft delete |
| 2     | `roles`              | unique role name                             |
| 3     | `permissions`        | unique permission key                        |
| 4     | `user_roles`         | user/role join table                         |
| 5     | `role_permissions`   | role/permission join table                   |
| 6     | `auth_tokens`        | hashed refresh/reset tokens                  |
| 7     | `District`           | unique `(province, city, code)`              |
| 8     | `SchoolLevel`        | unique level code, ordered by `sort_order`   |
| 9     | `Facility`           | unique facility slug                         |
| 10    | `School`             | unique slug, district FK, enums, soft delete |
| 11    | `SchoolLevelMapping` | composite PK, cascading FKs                  |
| 12    | `SchoolFacility`     | composite PK, cascading FKs                  |
| 13    | `School` (columns)   | `published_at` and `archived_at`             |
| 14    | `SchoolMedia`        | school FK, image metadata, ordered by `sort_order` |

Seeded reference data (idempotent, safe to run repeatedly):

- Tehran municipal districts 1–22 (`District`).
- Educational levels: preschool, primary, lower secondary, upper secondary.
- Facilities: library, laboratory, computer room, sports hall, swimming pool,
  auditorium, cafeteria, prayer room.
- Three clearly labelled fictional schools (`sample-school-*`). They are seeded
  as drafts and the seeder is a no-op when `NODE_ENV=production`.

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
(`enum_users_status`, `enum_auth_tokens_type`, `enum_School_school_type`,
`enum_School_gender`, `enum_School_status`). Rolling back all migrations leaves
only `SequelizeMeta`.

Rollbacks delete tables or columns and are destructive. The CLI refuses `down`,
`down:all` and `seed:undo` when `NODE_ENV=production` unless
`ALLOW_DESTRUCTIVE_DB_COMMANDS=true` is set explicitly after taking and
verifying a backup. Seeder rollbacks also refuse to remove records that are
still referenced by users, custom roles, schools or school join tables, and the
sample-school rollback only removes untouched draft sample rows.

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
