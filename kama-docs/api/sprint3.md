# Sprint 3 API: Claims, Evaluations, Reviews, Rankings and Audit Logs

All endpoints use the shared envelope: `{ "ok": true, "body": ... }` on success
and `{ "ok": false, "error": "...", "errors"?: [...] }` on failure. Authenticated
routes require `Authorization: Bearer <token>`.

## School ownership claims

| Method  | Path                                        | Access                | Purpose |
| ------- | ------------------------------------------- | --------------------- | ------- |
| `POST`  | `/api/v1/schools/:schoolId/claims`          | authenticated user    | Submit an ownership claim |
| `GET`   | `/api/v1/schools/:schoolId/claims/me`       | authenticated user    | Latest claim submitted by the caller for the school |
| `GET`   | `/api/v1/admin/school-claims`               | admin                 | List claims with pagination and `status`/`schoolId`/`claimantId` filters |
| `PATCH` | `/api/v1/admin/school-claims/:id`           | admin                 | Approve or reject a pending claim (`{ status, reason? }`) |

- Claim creation requires `fullName`, `nationalId`, `roleAtSchool` and at least
  one `supportingDocuments` entry (`ownership_deed`, `license`, `id_card`,
  `authorization_letter`, `other`).
- Only one `pending` or `approved` claim may exist per school; conflicts return
  `409`. A migration-level partial unique index enforces this rule.
- Claimants can only read their own claim. Identity fields and document
  references appear only in claimant/admin responses and are stripped from
  audit metadata.
- Decisions are recorded in `SchoolClaimDecision` history, and only pending
  claims can be decided (`409` otherwise).

## Evaluation criteria and categories

| Method   | Path                                              | Access | Purpose |
| -------- | ------------------------------------------------- | ------ | ------- |
| `GET`    | `/api/v1/evaluation-categories`                   | public | Active categories |
| `GET`    | `/api/v1/evaluation-criteria?categoryId=`         | public | Active criteria |
| `GET`    | `/api/v1/admin/evaluation-categories`             | admin  | All categories |
| `POST`   | `/api/v1/admin/evaluation-categories`             | admin  | Create category |
| `PATCH`  | `/api/v1/admin/evaluation-categories/:id`         | admin  | Update category |
| `GET`    | `/api/v1/admin/evaluation-criteria`               | admin  | All criteria/versions |
| `POST`   | `/api/v1/admin/evaluation-criteria`               | admin  | Create criterion (version 1) |
| `PATCH`  | `/api/v1/admin/evaluation-criteria/:id`           | admin  | Create next version and deactivate old version |
| `DELETE` | `/api/v1/admin/evaluation-criteria/:id`           | admin  | Deactivate criterion (never hard-deletes) |

- Weights are percentages; active category weights and active criterion weights
  per category must not exceed `100`.
- `dataType` is `numeric` or `boolean`; boolean criteria must use range `0..1`.
- Updates always append a new criterion row with `version + 1`; historical rows
  remain for evaluations that snapshot them. Only the latest version is editable.

## School evaluations

| Method  | Path                                      | Access            | Purpose |
| ------- | ----------------------------------------- | ----------------- | ------- |
| `POST`  | `/api/v1/schools/:schoolId/evaluations`   | admin, evaluator  | Create draft evaluation snapshotting active criteria |
| `GET`   | `/api/v1/schools/:schoolId/evaluations`   | admin, evaluator  | List evaluations (evaluators see only their own) |
| `GET`   | `/api/v1/evaluations/:id`                 | admin, owner      | Retrieve evaluation and score rows |
| `PATCH` | `/api/v1/evaluations/:id`                 | owning evaluator  | Edit draft notes/scores |
| `POST`  | `/api/v1/evaluations/:id/submit`          | owning evaluator  | Validate all scores and compute weighted total |
| `PATCH` | `/api/v1/admin/evaluations/:id/review`    | admin             | Approve or reject a submitted evaluation |
| `GET`   | `/api/v1/evaluations/:id/history`         | admin, owner      | Chronological audit history for the evaluation |

- Status lifecycle: `draft -> submitted -> approved|rejected`; invalid
  transitions return `409`.
- The active criteria definitions (ranges, weights, category weights, version)
  are copied into `criteriaSnapshot` and `EvaluationScore` rows at creation.
  Subsequent criteria updates never alter historical evaluations.
- Submission requires a valid score for every snapshot criterion.
- Scores are normalized to `0..100` per criterion, weighted within categories,
  then weighted across categories; totals are rounded to 2 decimals.

## School reviews and ratings

| Method   | Path                                        | Access             | Purpose |
| -------- | ------------------------------------------- | ------------------ | ------- |
| `GET`    | `/api/v1/schools/:schoolId/reviews`         | public             | Approved reviews with pagination and rating summary |
| `POST`   | `/api/v1/schools/:schoolId/reviews`         | authenticated user | Submit pending review (`rating` 1–5, `content`) |
| `PATCH`  | `/api/v1/reviews/:id`                       | review owner       | Edit own review (returns to `pending`) |
| `DELETE` | `/api/v1/reviews/:id`                       | review owner       | Soft-delete own review |
| `GET`    | `/api/v1/admin/reviews`                     | admin              | List reviews with filters |
| `PATCH`  | `/api/v1/admin/reviews/:id/moderate`        | admin              | Approve or reject (`rejectionReason` required on reject) |

- Public endpoints expose only published schools and `approved` reviews, and
  omit reviewer identity and moderation fields.
- Per-school duplicate reviews are prevented for active (non-deleted) reviews by
  a partial unique index on `(school_id, user_id) WHERE deleted_at IS NULL`;
  duplicates return `409`. Deleting a review frees the user to review again.

## School rankings

| Method  | Path                                  | Access | Purpose |
| -------- | ------------------------------------- | ------ | ------- |
| `GET`    | `/api/v1/rankings/schools`            | public | Paginated ranking of schools |
| `GET`    | `/api/v1/schools/:schoolId/ranking`   | public | Single school ranking or explicit unranked response |

- Only `approved` evaluations contribute; the latest approved evaluation per
  school (by `reviewedAt`, then `createdAt`, then `id`, descending) is used.
- Scores are recomputed from the stored snapshot and score rows.
- Schools without a valid approved evaluation are excluded from the ranked list;
  the single-school endpoint returns `{ ranked: false, rank: null, totalScore:
  null, reason: "No approved evaluation with valid scores", ... }`.
- Ties break deterministically: total score descending, school name ascending
  (case-insensitive), school id ascending.
- Expert evaluation scores are never combined with public user ratings.

## Audit logs

| Method | Path                            | Access | Purpose |
| ------ | ------------------------------- | ------ | ------- |
| `GET`  | `/api/v1/admin/audit-logs`      | admin  | Filtered, paginated audit history |

Filters: `action`, `entityType`, `entityId`, `actorId`, `schoolId`, `from`,
`to`, plus pagination/sorting query parameters.

- Audit logs are append-only: Sequelize hooks reject `update`, `destroy`,
  `bulkUpdate` and `bulkDestroy` operations.
- Each entry records actor id/role, action, entity reference, optional school id
  and timestamp. Metadata is recursively sanitized to remove sensitive identity,
  credential, document, contact and free-text fields, and long values are
  truncated.
- Evaluations, criteria, review moderation and claim submissions/decisions
  write audit entries inside the same database transaction as the business
  change.
