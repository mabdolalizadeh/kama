# کاما | KAMA

### گاهی برای ادامه دادن، باید کمی درنگ کرد.

**کاما (KAMA)** به معنای درنگ است؛ مکثی میان آنچه هست و آنچه می‌تواند باشد.

ما باور داریم که هر حرکت ارزشمند، با یک لحظه فکر کردن آغاز می‌شود. کاما با همین نگاه شکل گرفته است؛ تلاشی برای ساختن تجربه‌های دیجیتال هوشمند، ساده و معنادار که فناوری را در خدمت انسان قرار می‌دهند.

---

## درباره کاما

کاما یک برند در حوزه فناوری و نرم‌افزار است که با تمرکز بر طراحی و توسعه محصولات دیجیتال، به دنبال خلق راهکارهایی کاربردی، هوشمند و ماندگار است.

ما به جای پیچیده‌تر کردن دنیا، به دنبال ساده‌تر کردن آن هستیم.

## فلسفه ما

نام کاما از مفهوم درنگ الهام گرفته شده است.

در نوشتار، ویرگول مکثی کوتاه ایجاد می‌کند؛ اما به معنای پایان نیست. فرصتی است برای نفس کشیدن، بازنگری و ادامه دادن.

این همان نگاهی است که در کاما دنبال می‌کنیم:

- **Think:** پیش از ساختن، فکر می‌کنیم.
- **Design:** برای سادگی و تجربه بهتر طراحی می‌کنیم.
- **Build:** ایده‌ها را به محصولات واقعی تبدیل می‌کنیم.
- **Evolve:** متوقف نمی‌شویم و پیوسته بهتر می‌شویم.

## چشم‌انداز

ساختن محصولاتی که فقط ابزار نباشند؛ بلکه بخشی مؤثر از تجربه روزمره انسان‌ها شوند.

## ارزش‌های ما

- سادگی در طراحی و معماری
- نوآوری مبتنی بر نیاز واقعی
- کیفیت و پایداری در توسعه
- تفکر انتقادی و تصمیم‌گیری آگاهانه
- احترام به زمان و تجربه کاربران

## ارتباط با ما

- Website: Coming Soon
- GitHub: [KAMA](https://github.com/)

---

<p align="center">
  **KAMA — Pause. Think. Continue.**
  <br />
  <sub>کاما؛ درنگی برای بهتر ادامه دادن.</sub>
</p>

## Local Development

### Prerequisites

- Node.js 22 or newer
- npm 10 or newer

Versions are declared by the server workspace. The root tooling also requires Node.js 22 or newer through `concurrently`.

### Workspaces and installation

The repository is organized into three npm workspaces: `kama-client`, `kama-server`, and `kama-admin`. Install dependencies from the repository root:

```sh
npm install
```

### Starting development

Start all workspaces with:

```sh
npm run dev
```

This starts each workspace's `dev` script concurrently and stops the other processes if one fails. At present, `kama-client` and `kama-admin` do not contain package manifests or `dev` scripts, so the full command is blocked until those workspace scripts are provided.

Start the server independently with automatic reload:

```sh
npm run dev:server
```

Start it without reload with `npm run start --workspace=kama-server`. The server listens on port 3000 by default; set `PORT` to choose another port. `GET /health` returns a JSON health response.

The client and admin commands are `npm run dev:client` and `npm run dev:admin`, respectively.

### PostgreSQL and migrations

Start a local PostgreSQL 17 database with Docker Compose:

```sh
docker compose up -d postgres
```

Set the database connection in `kama-server/.env` (the compose defaults are shown):

```dotenv
DB_DIALECT=postgres
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=kama
DB_USER=kama
DB_PASSWORD=kama_dev
```

Alternatively set `DATABASE_URL` to a PostgreSQL connection URL. Before starting the server, apply migrations and seed the default roles and permissions:

```sh
npm run db:migrate --workspace=kama-server
npm run db:seed --workspace=kama-server
```

Use `npm run db:migrate:undo --workspace=kama-server` to revert the most recent migration. Destructive commands (`down`, `down:all`, `seed:undo`) are refused when `NODE_ENV=production` unless `ALLOW_DESTRUCTIVE_DB_COMMANDS=true` is set explicitly after taking a verified backup. The server authenticates to PostgreSQL on startup and exits with an error if the database is unavailable.

### Build, lint, and test

Root `npm run build` builds the client, admin and server TypeScript projects. Root `npm run lint` and `npm run test` run available scripts in all workspaces, skipping workspaces without those scripts.

Run server checks directly:

```sh
npm run lint --workspace=kama-server
npm run test --workspace=kama-server
```

Use `npm run test:watch --workspace=kama-server` to rerun tests while files change.

Set the PostgreSQL variables above for local development. `PORT` is optional and defaults to `3000`.

## Code Quality

The root `eslint.config.js` provides a reusable ESLint flat configuration. It applies `@eslint/js` recommended JavaScript rules and strict equality checks, with Node.js globals for server/config files and browser globals ready for client workspaces. `eslint-config-prettier` disables formatting rules that conflict with Prettier. Client/admin configuration is ready to be adopted when their workspace files are available; those workspaces are not currently present as npm packages.

The root `.prettierrc.json` defines the shared formatting conventions, and `.prettierignore` excludes dependencies, generated output, caches, and lockfiles. `.editorconfig` aligns encoding, line endings, indentation, and whitespace with Prettier. Markdown trailing spaces are preserved for intentional line breaks.

Quality commands:

```sh
npm run lint                 # Available workspace lint scripts
npm run lint:server          # Server lint only
npm run lint:fix             # Auto-fix root ESLint config and server files only
npm run lint:fix:server      # Auto-fix server files only
npm run format               # Format root configs/docs and server files only
npm run format:check         # Check those same permitted files
npm run format:server        # Format server files only
npm run format:check:server  # Check server formatting only
```

Root write commands explicitly target root configuration/documentation and `kama-server`; they do not traverse client or admin. Their lint/format scripts can be added to those workspaces when they become available and are within the permitted integration scope.

## Request Validation

Request schemas live in `kama-server/src/validators` and are built with [Zod](https://zod.dev). Shared primitives (UUID identifiers, pagination, coordinates) are defined in `common.validator.ts`, and module schemas such as `school.validator.ts` compose them.

Wire a schema into a route with the reusable middleware. It validates before any controller or database code runs, so invalid requests never modify the database:

```ts
import { validateRequest } from '../middlewares/validate.middleware.js';
import { createSchoolSchema, schoolIdParamSchema } from '../validators/school.validator.js';

router.post('/schools', validateRequest({ body: createSchoolSchema }), createSchool);
router.get('/schools/:id', validateRequest({ params: schoolIdParamSchema }), getSchool);
```

Invalid input returns HTTP `400` using the project's response envelope:

```json
{
  "ok": false,
  "error": "Validation failed",
  "errors": [{ "field": "coordinates.latitude", "message": "Latitude must be between -90 and 90" }]
}
```

Unknown fields are stripped by Zod's default object behavior, matching the convention used by `envSchema`.

## School Admin API

The school management endpoints are mounted at `/api/v1/admin/schools`. They
require a bearer access token for an `admin` user and support list, retrieve,
create, update and soft-delete operations.

```sh
GET    /api/v1/admin/schools
GET    /api/v1/admin/schools/:id
POST   /api/v1/admin/schools
PATCH  /api/v1/admin/schools/:id
DELETE /api/v1/admin/schools/:id
```

`SchoolService` holds the business rules (duplicate-slug checks, not-found
handling, coordinate mapping and join-table syncing), `SchoolController` maps
results to HTTP responses, and `authenticate` + `requireRole('admin')` guard the
routes. The service is available from `src/modules/schools`, and the route
grouping lives in `src/routes/index.ts`.

See [`kama-docs/api/school-admin.md`](kama-docs/api/school-admin.md) for request
and response examples, filters and error codes.

## Database Migrations

The schema is managed with Umzug + Sequelize migrations in
`kama-server/src/database/migrations`. Applied migrations are recorded in the
`SequelizeMeta` table and every migration is reversible.

```sh
npm run db:migrate --workspace=kama-server          # apply pending migrations
npm run db:migrate:status --workspace=kama-server   # show applied / pending
npm run db:migrate:undo --workspace=kama-server     # revert the latest migration
npm run db:migrate:undo:all --workspace=kama-server # revert everything
npm run db:seed --workspace=kama-server             # seed roles and permissions
npm run db:seed:undo --workspace=kama-server        # revert the latest seeder
```

The integration tests run the migrations against an in-memory
PostgreSQL-compatible database, so a real PostgreSQL server is not required for
`npm test`.

See [`kama-docs/database/migrations.md`](kama-docs/database/migrations.md) for
the migration order, constraints, rollback behaviour and how to add a new
migration.
