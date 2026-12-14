# School Admin API (S2-BE-04)

Administrator-only CRUD endpoints for schools.

- Base path: `/api/v1/admin/schools`
- All routes require a valid access token: `Authorization: Bearer <token>`
- All routes require the `admin` role
- Request bodies are validated with the schemas from S2-BE-03 before any
  controller or database code runs
- Successful responses use the shared `@mabdolalizadeh/responser` envelope
  (`{ "ok": true, "body": ... }`)
- Errors use `{ "ok": false, "error": "..." }`; validation failures also return
  an `errors` array of `{ field, message }`

## Endpoints

| Method   | Path                                    | Description                          |
| -------- | --------------------------------------- | ------------------------------------ |
| `GET`    | `/api/v1/admin/schools`                 | List schools with pagination/filters |
| `GET`    | `/api/v1/admin/schools/:id`             | Retrieve one school with relations   |
| `POST`   | `/api/v1/admin/schools`                 | Create a school                      |
| `PATCH`  | `/api/v1/admin/schools/:id`             | Update a school                      |
| `DELETE` | `/api/v1/admin/schools/:id`             | Soft-delete a school                 |
| `PATCH`  | `/api/v1/admin/schools/:id/status`      | Change publication status            |
| `PUT`    | `/api/v1/admin/schools/:id/facilities`  | Replace assigned facilities          |
| `GET`    | `/api/v1/admin/schools/:id/media`       | List school images                   |
| `POST`   | `/api/v1/admin/schools/:id/media`       | Upload a school image                |
| `DELETE` | `/api/v1/admin/schools/:id/media/:mediaId` | Delete a school image             |

Interactive documentation for every endpoint is served at `/api-docs` when
`API_DOCS_ENABLED=true` (the default). The generated OpenAPI document matches
the request/response shapes described here.

### List

Query parameters (all optional):

| Parameter    | Type                                            | Default     |
| ------------ | ----------------------------------------------- | ----------- |
| `page`       | integer ≥ 1                                     | `1`         |
| `limit`      | integer 1–100                                   | `20`        |
| `sortBy`     | `name` \| `city` \| `createdAt` \| `tuitionMin` | `createdAt` |
| `sortOrder`  | `asc` \| `desc`                                 | `desc`      |
| `search`     | string (matches school name)                    | –           |
| `city`       | string (matches district city)                  | –           |
| `districtId` | UUID                                            | –           |
| `schoolType` | `public` \| `private` \| `semi_private`         | –           |
| `gender`     | `boys` \| `girls` \| `mixed`                    | –           |
| `levelId`    | UUID (educational level)                        | –           |
| `facilityId` | UUID (facility)                                 | –           |
| `tuitionMin` | integer ≥ 0                                     | –           |
| `tuitionMax` | integer ≥ 0                                     | –           |

Response body:

```json
{
  "ok": true,
  "body": {
    "items": [],
    "pagination": { "page": 1, "limit": 20, "total": 0, "pages": 0 }
  }
}
```

### Create

Required fields: `name`, `slug`, `address`, `schoolType`, `gender`,
`districtId`, `coordinates`.

Optional fields: `description`, `tuitionMin`, `tuitionMax`, `status`
(`draft` by default), `levelIds`, `facilityIds`.

```json
{
  "name": "Kama High School",
  "slug": "kama-high-school",
  "address": "Valiasr Street, No. 12",
  "schoolType": "private",
  "gender": "mixed",
  "districtId": "3f1c2a9e-5b7d-4c8e-9f0a-1b2c3d4e5f60",
  "coordinates": { "latitude": 35.7, "longitude": 51.4 },
  "tuitionMin": 10000000,
  "tuitionMax": 25000000,
  "levelIds": [],
  "facilityIds": []
}
```

Returns `201` with the created school, including `district`, `levels` and
`facilities`.

### Update

Same fields as create, all optional, but at least one field must be provided.
Returns `200` with the updated school.

### Delete

Performs a soft delete (`paranoid` model) and returns `204 No Content`.

### Publication status

`PATCH /api/v1/admin/schools/:id/status` with `{ "status": "published" }`.

Allowed transitions:

| From        | To                      |
| ----------- | ----------------------- |
| `draft`     | `published`             |
| `published` | `archived`              |
| `archived`  | `draft`, `published`    |

Publishing sets `publishedAt` and clears `archivedAt`; archiving sets
`archivedAt`. Any other transition returns `409`.

### Facilities

`PUT /api/v1/admin/schools/:id/facilities` with `{ "facilityIds": ["..."] }`
replaces the school's facility assignments. Unknown ids return `400`. Facilities
can also be assigned during create/update through `facilityIds`.

### Media

`POST /api/v1/admin/schools/:id/media` accepts a JSON body:

```json
{
  "filename": "campus.jpg",
  "mimeType": "image/jpeg",
  "data": "<base64-encoded bytes>",
  "altText": "School campus",
  "sortOrder": 0
}
```

Allowed types are `image/jpeg`, `image/png`, `image/webp` and `image/gif`;
decoded files are limited to 5 MB. Files are written to `STORAGE_LOCAL_DIR`
(`uploads` by default) and served from `/uploads/...`. Deleting a media record
removes the stored file as well.

## Errors

| Status | When                                                        |
| ------ | ----------------------------------------------------------- |
| `400`  | Validation failed or a referenced record does not exist     |
| `401`  | Missing, invalid or expired access token                    |
| `403`  | Authenticated user is not an administrator                  |
| `404`  | School not found                                            |
| `409`  | Duplicate slug (checked in the service and by the database) |
| `500`  | Unexpected server error                                     |

## Implementation notes

- `SchoolService` owns business rules: duplicate-slug checks, not-found
  handling, column mapping (nested `coordinates` → `latitude`/`longitude`) and
  synchronising `levelIds`/`facilityIds` through the join tables.
- `SchoolController` only translates service results into HTTP responses.
- `authenticate` validates the JWT and attaches `{ sub, role }` to `req.user`;
  `requireRole('admin')` enforces authorization.
- `errorHandler` maps `AppError`, Zod, and Sequelize errors to the response
  envelope. Unexpected errors hide their message in production.
- Soft-deleted schools are excluded from reads automatically by `paranoid`.
