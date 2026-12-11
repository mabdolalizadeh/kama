# School Database Schema

Backlog item: **S2-BE-01 — Design school database schema (#22)**

Source of truth: `kama-server/src/database/models/`. School entities use
PascalCase table names (`School`, `District`, ...), while the authentication
foundation keeps its existing lowercase names (`users`, `roles`,
`permissions`). All models use `underscored` columns, UUID primary keys and
`timestamps: true`.

## Entities

| Model                | Table                | Purpose                                                   |
| -------------------- | -------------------- | --------------------------------------------------------- |
| `School`             | `School`             | School profile, location, tuition and publication state   |
| `District`           | `District`           | Administrative district (Tehran municipal districts 1–22) |
| `SchoolLevel`        | `SchoolLevel`        | Educational level (preschool, primary, …)                 |
| `SchoolLevelMapping` | `SchoolLevelMapping` | Many-to-many join between schools and levels              |
| `Facility`           | `Facility`           | Reusable facility (library, pool, laboratory, …)          |
| `SchoolFacility`     | `SchoolFacility`     | Many-to-many join between schools and facilities          |

## Relationships

```mermaid
erDiagram
    District ||--o{ School : contains
    School ||--o{ SchoolLevelMapping : offers
    SchoolLevel ||--o{ SchoolLevelMapping : offered_at
    School ||--o{ SchoolFacility : has
    Facility ||--o{ SchoolFacility : available_at
```

- **District 1 — N School.** Every school has exactly one district
  (`district_id`, `NOT NULL`, `ON DELETE RESTRICT`). A district cannot be
  removed while schools reference it.
- **School N — M SchoolLevel.** A school can offer several educational levels
  (e.g. primary + lower secondary). The join table has a composite primary key,
  so a level cannot be attached twice.
- **School N — M Facility.** Same pattern as levels; deleting a school removes
  its join rows (`ON DELETE CASCADE`).

## Tables

### `School`

| Column        | Type             | Null | Default    | Constraints                              |
| ------------- | ---------------- | ---- | ---------- | ---------------------------------------- |
| `id`          | UUID             | no   | `uuidv4()` | Primary key                              |
| `name`        | varchar(150)     | no   | —          | —                                        |
| `slug`        | varchar(180)     | no   | —          | **Unique**, `^[a-z0-9]+(?:-[a-z0-9]+)*$` |
| `description` | text             | yes  | —          | —                                        |
| `school_type` | enum             | no   | —          | `public`, `private`, `semi_private`      |
| `gender`      | enum             | no   | —          | `boys`, `girls`, `mixed`                 |
| `district_id` | UUID             | no   | —          | FK → `District.id`, `ON DELETE RESTRICT` |
| `address`     | varchar(500)     | no   | —          | —                                        |
| `latitude`    | double precision | no   | —          | `-90 … 90`                               |
| `longitude`   | double precision | no   | —          | `-180 … 180`                             |
| `tuition_min` | integer          | yes  | —          | `>= 0`                                   |
| `tuition_max` | integer          | yes  | —          | `>= 0` and `>= tuition_min`              |
| `status`      | enum             | no   | `draft`    | `draft`, `published`, `archived`         |
| `created_at`  | timestamp        | no   | —          | —                                        |
| `updated_at`  | timestamp        | no   | —          | —                                        |
| `deleted_at`  | timestamp        | yes  | —          | Soft delete (`paranoid`)                 |

Indexes: unique `slug` (from the column constraint), `schools_district_id_idx`,
`schools_status_idx`, `schools_type_gender_idx`.

### `District`

| Column                      | Type         | Null | Constraints                |
| --------------------------- | ------------ | ---- | -------------------------- |
| `id`                        | UUID         | no   | Primary key                |
| `province`                  | varchar(100) | no   | Part of unique key         |
| `city`                      | varchar(100) | no   | Part of unique key         |
| `code`                      | integer      | no   | `>= 0`, part of unique key |
| `name`                      | varchar(150) | no   | —                          |
| `created_at` / `updated_at` | timestamp    | no   | —                          |

Unique: `(province, city, code)`. Index: `(province, city)`.

Tehran example rows: `province = 'Tehran'`, `city = 'Tehran'`, `code = 1…22`,
`name = 'منطقه ۱' … 'منطقه ۲۲'`.

### `SchoolLevel`

| Column                      | Type         | Null | Default    | Constraints |
| --------------------------- | ------------ | ---- | ---------- | ----------- |
| `id`                        | UUID         | no   | `uuidv4()` | Primary key |
| `code`                      | varchar(50)  | no   | —          | **Unique**  |
| `name`                      | varchar(100) | no   | —          | —           |
| `sort_order`                | integer      | no   | `0`        | `>= 0`      |
| `created_at` / `updated_at` | timestamp    | no   | —          | —           |

Expected `code` values: `preschool`, `primary`, `lower_secondary`,
`upper_secondary`.

### `SchoolLevelMapping`

| Column                      | Type      | Null | Constraints                                    |
| --------------------------- | --------- | ---- | ---------------------------------------------- |
| `school_id`                 | UUID      | no   | PK, FK → `School.id`, `ON DELETE CASCADE`      |
| `school_level_id`           | UUID      | no   | PK, FK → `SchoolLevel.id`, `ON DELETE CASCADE` |
| `created_at` / `updated_at` | timestamp | no   | —                                              |

Composite primary key: `(school_id, school_level_id)`. Index on `school_level_id`.

### `Facility`

| Column                      | Type         | Null | Constraints |
| --------------------------- | ------------ | ---- | ----------- |
| `id`                        | UUID         | no   | Primary key |
| `name`                      | varchar(120) | no   | —           |
| `slug`                      | varchar(140) | no   | **Unique**  |
| `category`                  | varchar(80)  | yes  | —           |
| `created_at` / `updated_at` | timestamp    | no   | —           |

Index: `facilities_category_idx`.

### `SchoolFacility`

| Column                      | Type      | Null | Constraints                                 |
| --------------------------- | --------- | ---- | ------------------------------------------- |
| `school_id`                 | UUID      | no   | PK, FK → `School.id`, `ON DELETE CASCADE`   |
| `facility_id`               | UUID      | no   | PK, FK → `Facility.id`, `ON DELETE CASCADE` |
| `created_at` / `updated_at` | timestamp | no   | —                                           |

Composite primary key: `(school_id, facility_id)`. Index on `facility_id`.

## Design decisions

- **No City/Province tables yet.** `District` stores `province` and `city` as
  text so the platform can support other cities later without a premature
  entity. This avoids duplicating data while keeping Tehran simple.
- **Slugs are unique.** Public school pages resolve schools by slug, so the
  database enforces uniqueness and a URL-safe format.
- **Publication states** are `draft → published → archived`. New schools start
  as `draft`; only `published` schools appear publicly.
- **Multiple levels** are modelled as a many-to-many relation, not an array
  column, so filtering and reporting by level stay index-friendly.
- **Tuition** is stored as whole Toman amounts in `integer` columns. Values are
  nullable until a school provides them; the model validates
  `tuition_min <= tuition_max`.
- **Soft delete** applies to `School` only (`paranoid`). Reference data
  (`District`, `SchoolLevel`, `Facility`) is hard-deleted.
- **Coordinates** use `double precision` so map queries and distance sorting
  work without casting.

## Scope notes

- Migrations for these tables are implemented in
  `kama-server/src/database/migrations` (see
  [`migrations.md`](migrations.md)). Models remain the source of truth for
  application queries.
- Seeding Tehran districts, school levels and facilities is a separate data
  task.
- The request validators from **S2-BE-03 (#24)** already use the same
  `schoolType`, `gender` and tuition rules. After this schema lands, the
  validator can be extended with `slug`, `districtId`, `status`, levels and
  facilities.
