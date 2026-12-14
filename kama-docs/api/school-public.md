# Public School API (S2-BE-06 / S2-BE-07 / S2-BE-08 / S2-BE-09)

Anonymous, read-only endpoints used by the public school discovery site.

- Base path: `/api/v1`
- No authentication is required.
- Every response uses `{ "ok": true, "body": ... }` (or
  `{ "ok": false, "error": "..." }` on failure).
- Only schools with `status = published` and no soft delete are returned.

## Endpoints

| Method | Path                  | Description                              |
| ------ | --------------------- | ---------------------------------------- |
| `GET`  | `/api/v1/schools`     | List published schools with filters      |
| `GET`  | `/api/v1/schools/:slug` | Retrieve one published school by slug  |
| `GET`  | `/api/v1/facilities`  | List facility reference data             |

## Listing

Query parameters (all optional except pagination defaults):

| Parameter    | Type                                            | Default     |
| ------------ | ----------------------------------------------- | ----------- |
| `page`       | integer ≥ 1                                     | `1`         |
| `limit`      | integer 1–100                                   | `20`        |
| `sortBy`     | `name` \| `city` \| `createdAt` \| `tuitionMin` | `createdAt` |
| `sortOrder`  | `asc` \| `desc`                                 | `desc`      |
| `search`     | string (school name)                            | –           |
| `city`       | string                                          | –           |
| `districtId` | UUID                                            | –           |
| `schoolType` | `public` \| `private` \| `semi_private`         | –           |
| `gender`     | `boys` \| `girls` \| `mixed`                    | –           |
| `levelId`    | UUID                                            | –           |
| `facilityId` | UUID                                            | –           |
| `tuitionMin` | integer ≥ 0                                     | –           |
| `tuitionMax` | integer ≥ 0                                     | –           |

Filters combine with `AND`. Search normalizes common Persian/Arabic character
variants (for example `ی`/`ي` and `ک`/`ك`), ignores diacritics and zero-width
non-joiners, and is case-insensitive.

```json
{
  "ok": true,
  "body": {
    "items": [
      {
        "id": "…",
        "name": "Kama High School",
        "slug": "kama-high-school",
        "description": "…",
        "schoolType": "private",
        "gender": "mixed",
        "address": "Valiasr Street",
        "coordinates": { "latitude": 35.7, "longitude": 51.4 },
        "tuitionMin": 10000000,
        "tuitionMax": 25000000,
        "publishedAt": "2026-01-01T00:00:00.000Z",
        "district": { "id": "…", "name": "District 1", "province": "Tehran", "city": "Tehran" },
        "levels": [{ "id": "…", "code": "primary", "name": "Primary" }],
        "facilities": [{ "id": "…", "name": "Library", "slug": "library", "category": "education" }],
        "media": [{ "id": "…", "url": "/uploads/schools/…/photo.jpg", "altText": null, "sortOrder": 0 }]
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 1, "pages": 1 }
  }
}
```

## Profile

`GET /api/v1/schools/:slug` returns the same public shape for one published
school. Draft, archived, soft-deleted and unknown slugs all return `404`, so the
endpoint does not reveal unpublished records.

## Errors

| Status | When                                             |
| ------ | ------------------------------------------------ |
| `400`  | Invalid query parameters                         |
| `404`  | School not found or not published                |
| `500`  | Unexpected server error                          |

Interactive documentation is available at `/api-docs`.
