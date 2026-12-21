# Verification and debugging

**NOT EXECUTED** applies to every application check below. Implementation is **NOT STARTED**. This is the verification map for [requirements](requirements.md). Environment smoke checks belong in the [environment report](environment-report.md).

## Setup and data safety

- Use the actual Express factory, real models and isolated MongoDB. Before the first connection require test mode, a dedicated MONGODB_TEST_URI pointing to a separate disposable listener at 127.0.0.1:27018 with its own data directory, distinct from development on port 27017, and an exact database name of eventops_test. Check the resolved connection name again before any write. No fallback to development. Abort on missing, ambiguous, remote or mismatched configuration. Prove refusal with inert configuration tests before running integration tests.
- Use a fresh isolated test instance for exact counts or a confirmed empty dedicated test database. Never repurpose an occupied database. Serialise fixture-dependent suites and workers. Use synthetic unique titles and track inserted IDs. Any authorised fixture cleanup must repeat guards, target only this run's fixture IDs and stop on ambiguity. No database drops, blanket deletes, or destructive tests against eventops_dev. Use an independent disposable service for CI.
- Run browsers against an explicitly test-configured API. Verify its database before startup and isolate ports from the developer app. No automatic reuse of a running development server. Failure tests may disconnect only their own client or use an intentionally unavailable local endpoint. Never shut down a shared database.
- Record revision, mode, versions, commands, date, outcome, expected vs actual, defect IDs, reruns and sanitised evidence in the process report and docs/evidence/testing. Keep private logs and traces out of public history.

## Layer 1 · unit and component tests

Use Vitest for pure validation, transition and history logic. Exercise the backend cases below with deterministic clocks, explicit object snapshots and boundary inputs. Include checks that department reference comparisons normalise IDs, no-op edits do not change time and invalid configuration fails closed.

Use React Testing Library to drive user-visible states and meaningful accessible names. Controlled network responses here isolate component states. Critical browser evidence still requires real services.

| ID | Scenario and assertion |
|---|---|
| F01 | Five returned metrics, including zeros and overlapping Critical unresolved, plus five newest rows render accurately. |
| F02 | Loading announces busy state without fake totals. Empty directory, queue and no matches show distinct next actions. |
| F03 | Required markers, length boundaries, trim and field errors work by keyboard. Invalid submissions send no request and focus the first error. |
| F04 | Read failure, 503 and successful retry clear stale errors. Failed submissions preserve input. No success notice during failure. |
| F05 | One click sequence produces one in-flight save. Correct payload and edit version. Success shown only after actual API success. |
| F06 | Confirmation has accessible name and focus containment. Cancel and Escape send nothing. Failure, retry, 204 handling and focus restoration work. |
| F07 | Queries combine, encode and reset page. A late response cannot replace newer results. Back navigation restores submitted filters. |
| F08 | Missing incident and 409 conflict offer recovery, preserve draft where applicable and prevent silent overwrite. |
| F09 | Timeline order, null labels, department lookup and resolution timestamp follow detail contract. Text containing markup stays inert. |

## Layer 2 · API integration

Use Supertest against the real app and isolated MongoDB. Check status, headers, response shape, error codes and independently read stored state. For rejected writes compare complete before/after documents, counts, version and history. Exercise all [contract examples](api.md) and use deliberate mismatches to detect client/server drift.

| ID | Mandatory scenario and expected evidence |
|---|---|
| B01 | Health 200 on bounded ping, 503 on unavailable connection, then real recovery. No connection details leaked. |
| B02 | Explicit seed twice gives six unique departments with unchanged IDs, descriptions and times. Directory ordered by name. Empty directory read never seeds. |
| B03 | Valid creation returns 201, Location, Open default, version 0, one Created event, null resolvedAt and equal timestamps. Read persisted detail back. |
| B04 | Missing, null, blank and overlong required texts fail 400. Exact maxima pass. Check all optional maxima too. |
| B05 | Trim surrounding spaces, clear optional blanks or null, preserve omitted labels on update. Required whitespace fails. |
| B06 | Validate all priority and status values. Invalid case, absent required priority and null status fail. |
| B07 | Missing, malformed and well-formed unknown department IDs fail writes. Reassignment to an existing department changes the reference. |
| B08 | Invalid path IDs yield 400. Valid absent IDs yield 404 on GET, PATCH and DELETE. Detail includes the complete public projection. |
| B09 | Same-time creates sort consistently by descending ID. Boundaries, defaults, out-of-range pages, count and non-overlap on a fixed dataset. |
| B10 | Title and description matches ignore case. Combine q and all three exact filters with distractors. Verify zero matches, unknown filter ID and pre-pagination count. |
| B11 | Punctuation and regex syntax match literally. Reject long queries, duplicate keys, nested operators, arbitrary sorting and invalid pagination. |
| B12 | One edit changes priority and status together. Verify two old/new events with one timestamp and one version increment. Unchanged fields add nothing. |
| B13 | Initially Resolved has one Created event and resolvedAt equal to creation time. Transition into Resolved uses update time. |
| B14 | Reopen into each active status clears resolution. Re-resolving assigns a new time using a controlled clock. |
| B15 | Edit location while Resolved and explicitly repeat the status. Preserve prior resolution time and append only the location change. |
| B16 | Normalised no-op preserves every stored field. Empty, mixed invalid and protected-field updates fail entirely. |
| B17 | Race two different changes on one revision. Exactly one 200 and one 409, no losing history. Verify newest 100 entries after the cap and unchanged state on rejected writes. |
| B18 | Missing, malformed and stale version headers yield 400 or 409 as appropriate for PATCH and DELETE. Race edit against delete and check only one success with 404 or 409 for the loser. |
| B19 | Current delete returns empty 204, removes embedded history, preserves unrelated records and department, and leaves 404 on repeated access. |
| B20 | Independently count a status/priority grid, including Critical resolved. Check total, partition and critical subset, five recent summaries and empty zeros. |
| B21 | Recalculate after creation, priority change, resolution, reopen and deletion. Cross-check totals against stored data across multiple pages. |
| B22 | Reject operator objects, arrays, mass assignment, malformed JSON, invalid media type and oversized bodies with 400, 415 or 413. |
| B23 | Dedicated connection outage causes bounded 503 on reads and writes. Verify no false success, inspect state after recovery. |
| B24 | Trigger a controlled unexpected error in the test harness only. Verify generic 500 with no stack, query, credentials or raw database message. |
| B25 | Reject remote binding, invalid Host and foreign or null Origin. Verify permitted proxy request, preflight and version header. No wildcard access. Against the actual Vite listener request harmless sentinel files outside the client tree, including blocked paths for .tools, .local, .env, server config, private evidence and workspace parent traversal. Verify no sentinel content is served, including via the development filesystem route. Never use real secret files. |

## Layer 3 · browser workflows

Use Playwright with real React, Express and MongoDB. Keep workflows independent with their own known fixtures. Wait for specific responses and visible state. No fixed sleeps or intercepted success responses.

| ID | Journey | Acceptance |
|---|---|---|
| E1 | Dashboard → report → select department and priority → save | One persisted record with correct detail, timestamps and creation event |
| E2 | Queue → search → combine all filters → page → clear | Expected subset only, stable controls and useful no-results recovery |
| E3 | Edit → assign team → In Progress → resolve → reopen | Each transition persists, time sets and clears, timeline reflects edits |
| E4 | Create or edit → hard refresh → navigate away and reopen | Same ID, persisted values and history from fresh reads |
| E5 | Cancel deletion → confirm → refresh list and dashboard | Cancel leaves record, confirmation removes it and changes matching totals |

**V1–3** run the lifecycle at 375, 768 and 1440 px respectively. Check long content, page overflow, touch targets, keyboard navigation, focus visibility, modal dismissal, contrast, labels and usable errors. Capture genuine screens. Manually check zoom and announcements.

**M1** manually open an isolated database-backed session. Create, edit and resolve a synthetic record. Inspect the stored reference, history and timestamps read-only. Restart only the test API, refresh, compare detail and counts by ID, then verify authorised fixture deletion via UI. Preserve evidence.

## Commands and release gates

Proposed root commands become available only after implementation. Internal targets are 20+ meaningful backend, 8+ frontend, five browser workflows and three viewport checks. These are engineering targets. Results and coverage determine acceptance.

| Gate | Required work |
|---|---|
| Q1 | Run npm run lint, npm run format:check, npm run typecheck, npm run test:unit, npm run test:integration, npm run test:e2e and npm run build. Include backend and frontend suites and verify the built client. Mirror reproducible checks in GitHub Actions. |
| Q2 | Inspect binding, CORS, validation, responses, database guards and dependencies. Record dependency audit and secret scan of files and history with reviewed tooling. Inspect screenshots and logs manually for private material. |
| Q3 | Follow README from a clean checkout with npm ci, local configuration, npm run seed and npm run dev against a fresh demonstration database. Verify the documented setup and separately run M1 in test mode. |
| Q4 | Independent review of P0, coverage, real evidence, limitations, 3–5 user Code0 activities and README. Check authorised public source accessibility anonymously, remote commit, links and demo. Never submit automatically. |

A release needs all mandatory checks executed and verified, no broken P0, no critical or high defects, no exposed secrets or fabricated claims and accurate documentation. Investigate any mandatory failure before sign-off.

## Debugging and defect log

Reproduce → capture evidence → isolate cause → smallest correct change → add a regression test → rerun affected checks → rerun the full suite before release. Record every defect with ID, severity, revision, steps, expected/actual, evidence, cause, fix commit, regression, rerun outcome, owner and disposition. Keep unresolved cases visible in the process report. Do not remove failing tests, disable strict checks, hide errors, simulate real functionality or mark an unverified fix complete.

| ID | Severity | Revision and reproduction | Expected / actual and evidence | Cause and correction | Regression and rerun | Owner and status |
|---|---|---|---|---|---|---|
