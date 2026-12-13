# Remaining Assigned Backlog

Audit date: 2026-12-11. Authenticated assignee: `mabdolalizadeh`. The audit includes 34 assigned issues (20 Sprint 1 and 14 Sprint 2); 20 are closed and 14 are open. Project: [Kama](https://github.com/users/mabdolalizadeh/projects/4), statuses use the existing `Todo`, `In progress`, and `Done` options.

## Audit notes

- Closed Sprint 1 issues #1–#21 and closed Sprint 2 issues #22, #23, and #35 were checked against repository structure, docs, package scripts, backend source, and school UI. The closure review is not sufficient to reopen them: backend issue #24 and several sprint task numbers are not assigned to this user / are absent from this issue list; closed status alone is not proof of missing work.
- #35 has a school-card implementation in `kama-client`, but the client directory has pre-existing user edits/deletions and is unverified in this audit.
- #39 is partially implemented locally in `kama-school/src/views/admin/SchoolsPage.tsx` and `src/api/schools/school-api.ts`: API-backed listing/table/status/error/empty states and routes exist. Authentication route protection is absent in this application, create/edit routes remain placeholders, archive action is missing, and build/lint could not run because local Node fails to load `icu4c@77`. This work is uncommitted and must not be considered Done. Its Project status is In progress.
- The working tree contained pre-existing edits/deletions in `kama-client`; those were preserved. `master` was ahead by two commits and behind by one; no synchronization of Git history was attempted.
- Issue requirements and blockers are reproduced at a summary level below. Existing issue bodies contain the full acceptance criteria and Definition of Done.

## Admin Panel

| Issue | Backlog ID | Title | Sprint | Priority | Application | Status | Missing Work | Blockers |
|---|---|---|---|---|---|---|---|---|
| [#39](https://github.com/mabdolalizadeh/kama/issues/39) | S2-FE-05 | Implement admin school listing page | Sprint 2 | P0 | School Dashboard (`kama-school`) | PARTIALLY DONE | Reuse existing protected admin route (none found), archive action, complete create/edit route behavior, build and verify responsive/accessibility criteria | Sprint 1 #15/#16/#18 considered satisfied by repo; API login/token storage not implemented in this app |
| [#40](https://github.com/mabdolalizadeh/kama/issues/40) | S2-FE-06 | Implement admin school create/edit form | Sprint 2 | P0 | School Dashboard (`kama-school`) | TODO | Reusable validated create/edit form for school data, server error handling, submission states | Depends on #39; district/level data APIs not found |
| [#41](https://github.com/mabdolalizadeh/kama/issues/41) | S2-FE-07 | Implement school publishing controls | Sprint 2 | P0 | School Dashboard (`kama-school`) | TODO | Status actions, confirmation, refresh after mutation | Depends on #39 and backend #26 publish/archive workflow |
| [#43](https://github.com/mabdolalizadeh/kama/issues/43) | S2-FE-09 | Implement school media upload UI | Sprint 2 | P2 | School Dashboard (`kama-school`) | TODO | Preview, progress, remove, errors | Depends on #40 and backend #32 |
| [#47](https://github.com/mabdolalizadeh/kama/issues/47) | S2-INT-02 | Integrate admin school APIs with frontend | Sprint 2 | P0 | School Dashboard + Backend | TODO | Connect list/create/edit/publish/archive, auth failures, refresh after writes | Backend #25/#26, UI #39–#41; Sprint 1 #17/#20 prerequisite |

## School Dashboard

| Issue | Backlog ID | Title | Sprint | Priority | Application | Status | Missing Work | Blockers |
|---|---|---|---|---|---|---|---|---|
| [#39](https://github.com/mabdolalizadeh/kama/issues/39) | S2-FE-05 | Implement admin school listing page | Sprint 2 | P0 | School Dashboard (`kama-school`) | PARTIALLY DONE | See Admin Panel group | See Admin Panel group |
| [#40](https://github.com/mabdolalizadeh/kama/issues/40) | S2-FE-06 | Implement admin school create/edit form | Sprint 2 | P0 | School Dashboard (`kama-school`) | TODO | See Admin Panel group | See Admin Panel group |
| [#41](https://github.com/mabdolalizadeh/kama/issues/41) | S2-FE-07 | Implement school publishing controls | Sprint 2 | P0 | School Dashboard (`kama-school`) | TODO | See Admin Panel group | See Admin Panel group |
| [#43](https://github.com/mabdolalizadeh/kama/issues/43) | S2-FE-09 | Implement school media upload UI | Sprint 2 | P2 | School Dashboard (`kama-school`) | TODO | See Admin Panel group | See Admin Panel group |
| [#45](https://github.com/mabdolalizadeh/kama/issues/45) | S2-FE-11 | Add school discovery frontend tests | Sprint 2 | P1 | School Dashboard / Client | TODO | Automated tests for cards, filters, pagination, empty/error states | Depends on #35–#38 and Sprint 1 #19; no frontend test script in `kama-school` |

## Client / Landing Application

| Issue | Backlog ID | Title | Sprint | Priority | Application | Status | Missing Work | Blockers |
|---|---|---|---|---|---|---|---|---|
| [#36](https://github.com/mabdolalizadeh/kama/issues/36) | S2-FE-02 | Implement school listing page | Sprint 2 | P0 | Client (`kama-client`) | TODO | Listing and responsive cards | Depends on #35; Sprint 1 #15/#16; local client changes present |
| [#37](https://github.com/mabdolalizadeh/kama/issues/37) | S2-FE-03 | Implement school search and filter UI | Sprint 2 | P0 | Client (`kama-client`) | TODO | Search debounce, combined URL-backed filters, reset | Depends on #36 |
| [#38](https://github.com/mabdolalizadeh/kama/issues/38) | S2-FE-04 | Implement school profile page | Sprint 2 | P0 | Client (`kama-client`) | TODO | Slug profile and optional data states | Sprint 1 #15/#16/#18; backend #29 |
| [#42](https://github.com/mabdolalizadeh/kama/issues/42) | S2-FE-08 | Implement pagination and UI states | Sprint 2 | P0 | Client (`kama-client`) | TODO | API-metadata pagination, loading/empty/retry states | Depends on #36 |
| [#44](https://github.com/mabdolalizadeh/kama/issues/44) | S2-FE-10 | Implement responsive and RTL layouts | Sprint 2 | P0 | Client + School Dashboard | TODO | Verify/fix overflow, RTL controls, mobile usability, keyboard access | Sprint 1 #18; must audit both applications |
| [#46](https://github.com/mabdolalizadeh/kama/issues/46) | S2-INT-01 | Integrate public school APIs with frontend | Sprint 2 | P0 | Client + Backend | TODO | Real API client for listing/search/filter/profile, errors | Backend #27–#29, client #36–#38/#42, Sprint 1 #17/#20 |

## Backend

| Issue | Backlog ID | Title | Sprint | Priority | Application | Status | Missing Work | Blockers |
|---|---|---|---|---|---|---|---|---|
| [#26](https://github.com/mabdolalizadeh/kama/issues/26) | S2-BE-05 | Implement school publish and archive workflow | Sprint 2 | P0 | Backend | TODO | Transition validation and endpoints | Existing CRUD #25; dependency for #41/#47 |
| [#27](https://github.com/mabdolalizadeh/kama/issues/27) | S2-BE-06 | Implement public school listing API | Sprint 2 | P0 | Backend | TODO | Public published-only list endpoint | #22–#24 |
| [#28](https://github.com/mabdolalizadeh/kama/issues/28) | S2-BE-07 | Implement school search, filters and pagination | Sprint 2 | P0 | Backend | TODO | Full filters and pagination semantics | #27 |
| [#29](https://github.com/mabdolalizadeh/kama/issues/29) | S2-BE-08 | Implement public school profile API | Sprint 2 | P0 | Backend | TODO | Public slug detail endpoint | #27 |
| [#30](https://github.com/mabdolalizadeh/kama/issues/30) | S2-BE-09 | Implement school facilities management | Sprint 2 | P1 | Backend | TODO | Facilities CRUD/association APIs | #22–#24 |
| [#31](https://github.com/mabdolalizadeh/kama/issues/31) | S2-BE-10 | Implement school seed data | Sprint 2 | P1 | Backend | TODO | Reference and sample school data | #22/#23 |
| [#32](https://github.com/mabdolalizadeh/kama/issues/32) | S2-BE-11 | Implement school media management | Sprint 2 | P2 | Backend | TODO | Upload/storage/removal APIs | Existing storage configuration; dependency of #43 |
| [#33](https://github.com/mabdolalizadeh/kama/issues/33) | S2-BE-12 | Add school API integration tests | Sprint 2 | P1 | Backend | TODO | Integration coverage for school workflows | #25–#29 and database test setup |
| [#34](https://github.com/mabdolalizadeh/kama/issues/34) | S2-BE-13 | Document school APIs with Swagger | Sprint 2 | P2 | Backend | TODO | OpenAPI operations/schemas | Existing API docs config |
| [#47](https://github.com/mabdolalizadeh/kama/issues/47) | S2-INT-02 | Integrate admin school APIs with frontend | Sprint 2 | P0 | School Dashboard + Backend | TODO | See Admin Panel group | See Admin Panel group |
| [#46](https://github.com/mabdolalizadeh/kama/issues/46) | S2-INT-01 | Integrate public school APIs with frontend | Sprint 2 | P0 | Client + Backend | TODO | See Client / Landing group | See Client / Landing group |
| [#48](https://github.com/mabdolalizadeh/kama/issues/48) | S2-INT-03 | Perform end-to-end school workflow testing | Sprint 2 | P0 | Backend + Client + School Dashboard | TODO | Test full create/publish/discover/profile/archive flow; resolve defects | Depends on #46/#47/#33/#44 |
| [#49](https://github.com/mabdolalizadeh/kama/issues/49) | S2-INT-04 | Deploy sprint release to staging | Sprint 2 | P0 | Shared Infrastructure | BLOCKED | CI/environment/migrations/staging smoke tests and deployment notes | Depends on #48 and closed Sprint 1 #21; no staging deployment evidence found |

## Shared Infrastructure

| Issue | Backlog ID | Title | Sprint | Priority | Application | Status | Missing Work | Blockers |
|---|---|---|---|---|---|---|---|---|
| [#49](https://github.com/mabdolalizadeh/kama/issues/49) | S2-INT-04 | Deploy sprint release to staging | Sprint 2 | P0 | Shared Infrastructure | BLOCKED | See Backend group | End-to-end workflow #48 is unfinished; staging credentials/environment unavailable in repository |

## Evaluator Dashboard

No unfinished assigned issues specifically map to `kama-evaluator`.

## Other

No additional unfinished assigned issues were identified. Issues #22 and #23 are closed and implementation appears in `kama-server`; #24 does not appear among the 34 assigned issues returned.

## School discovery frontend cycle — 2026-12-14

Implemented on `feature/S2-school-discovery-ui` from `master` at `942054c`:

- #36: added `/schools`, responsive listing layout, and reuse of the existing `SchoolCard`.
- #37: added Persian search/type/gender/district-or-city/level/tuition controls, URL query state, clearing filters, pagination reset, 300 ms request debounce, and abort protection against stale responses.
- #42: added API-metadata pagination, loading skeletons, empty results, error state, and retry.
- #38: added `/schools/:slug` profile structure; it displays only returned school, district, level, facility, address, and description data. Ratings/reviews/assessment values are not invented.
- #45: added mocked frontend tests for result/card display, loading/empty state, request errors/retry, and search query.

The API adapter calls `GET /schools` and `GET /schools/:slug`. These shapes/parameters are provisional and isolated in `kama-client/src/lib/api.ts`, guided by the issue descriptions and existing API response envelope. Backend issues #27, #28, and #29 are assigned to `aminmm1379`; no backend code was changed. Live API integration, contract alignment, and end-to-end testing remain pending those endpoints.

Verification: `kama-client` build and lint pass; tests pass (4 files, 8 tests). The tests use mocked responses and do not assert that the public backend endpoints are operational. The commit was pushed on the feature branch; issues remain open pending backend integration, required review, and merge.
