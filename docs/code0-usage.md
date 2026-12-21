# Code0 evidence log

No development interaction has occurred. Installation is distinct from activation, authentication and genuine use. User completes onboarding directly in VS Code; never paste credentials into chat. Existing Codex subscription may be a Code0 provider where supported; no paid API is required or approved.

| Checkpoint | Stage | Objective | Suggested prompt |
|---|---|---|---|
| C01 | 3 | Architecture | Analyse EventOps responsibilities of frontend, backend, routes, controllers, services and models. Reference actual source files. |
| C02 | 3 | Validation | Trace incident creation validation, persistence and error handling. Identify source-based edge cases. |
| C03 | 4 | Cross-file flow | Trace incident creation from React form through Express to MongoDB, citing functions and files. |
| C04 | 5 | Debugging | Investigate this genuine observed issue: [insert actual reproduction]. Cite source and propose the smallest safe correction. |
| C05 | 6 | Test review | Review incident lifecycle code and tests. Identify important untested cases with source references. |

For each checkpoint below all actual fields remain PENDING. Suggested prompts above are not actual interactions.

## C01

- Status: PENDING
- Actual prompt: PENDING
- Actual response summary: PENDING
- Referenced source files: PENDING
- Independent verification: PENDING
- Action taken: PENDING
- Final outcome: PENDING
- Evidence filename: PENDING
- Repository commit/version: PENDING
- QA observations (accuracy, freshness, reproducibility, reliability): PENDING
- Product observations (friction, usability, improvement opportunity): PENDING

## C02

- Status: PENDING
- Actual prompt: PENDING
- Actual response summary: PENDING
- Referenced source files: PENDING
- Independent verification: PENDING
- Action taken: PENDING
- Final outcome: PENDING
- Evidence filename: PENDING
- Repository commit/version: PENDING
- QA observations (accuracy, freshness, reproducibility, reliability): PENDING
- Product observations (friction, usability, improvement opportunity): PENDING

## C03

- Status: PENDING
- Actual prompt: PENDING
- Actual response summary: PENDING
- Referenced source files: PENDING
- Independent verification: PENDING
- Action taken: PENDING
- Final outcome: PENDING
- Evidence filename: PENDING
- Repository commit/version: PENDING
- QA observations (accuracy, freshness, reproducibility, reliability): PENDING
- Product observations (friction, usability, improvement opportunity): PENDING

## C04

- Status: PENDING
- Actual prompt: PENDING
- Actual response summary: PENDING
- Referenced source files: PENDING
- Independent verification: PENDING
- Action taken: PENDING
- Final outcome: PENDING
- Evidence filename: PENDING
- Repository commit/version: PENDING
- QA observations (accuracy, freshness, reproducibility, reliability): PENDING
- Product observations (friction, usability, improvement opportunity): PENDING

## C05

- Status: PENDING
- Actual prompt: PENDING
- Actual response summary: PENDING
- Referenced source files: PENDING
- Independent verification: PENDING
- Action taken: PENDING
- Final outcome: PENDING
- Evidence filename: PENDING
- Repository commit/version: PENDING
- QA observations (accuracy, freshness, reproducibility, reliability): PENDING
- Product observations (friction, usability, improvement opportunity): PENDING

Minimum three genuine activities; target five. Capture actual prompts and responses with relevant source or test evidence, sanitize credentials and personal data, and store under docs/evidence/code0/. Do not start the separate QA/product assessments now.

## Prepared source-based investigations — build in progress

These are prepared prompts and verification instructions, not completed interactions. All actual response/action/evidence fields remain PENDING. Associate each with the next verified backend milestone commit, not an invented revision.

- **C01 (Stage 3 — Architecture):**
  - *Exact prompt:* Read `server/src/main.ts`, `server/src/app.ts`, `server/src/config.ts`, `server/src/database.ts`, and `server/src/models.ts`. Explain startup versus app factory, request policy, route/domain/storage responsibilities, and actual MongoDB boundaries.
  - *Relevant source files:* `server/src/main.ts`, `server/src/app.ts`, `server/src/config.ts`, `server/src/database.ts`, `server/src/models.ts`.
  - *Expected objective:* Confirm strict separation of Express app creation from port binding, loopback/origin enforcement, and database readiness checks.
  - *Independent verification:* Trace imports and `GET /api/health` ping path; compare against `docs/architecture.md` and `server/src/tests/unit.test.ts`.
  - *Potential engineering action:* Tighten or document any undocumented middleware ordering or config guard gap if surfaced.
- **C02 (Stage 3 — Validation):**
  - *Exact prompt:* Trace `POST /api/incidents` in `server/src/app.ts` through `server/src/validation.ts`, `server/src/incidents.ts`, and `server/src/models.ts`. Explain required/unknown fields, department reference verification, creation/history timestamps, and controlled errors.
  - *Relevant source files:* `server/src/app.ts`, `server/src/validation.ts`, `server/src/incidents.ts`, `server/src/models.ts`, `server/src/errors.ts`.
  - *Expected objective:* Verify Zod `strictObject` allowlisting, UTF-16 length semantics, department existence check, and single-clock timestamp initialisation.
  - *Independent verification:* Compare against `docs/api.md` and `server/src/tests/integration.test.ts` (`B03–B07`, `B22`).
  - *Potential engineering action:* Add targeted boundary or error-mapping test cases if a subtle validation mismatch is identified.
- **C03 (Stage 4 — Cross-file flow):**
  - *Exact prompt:* Trace incident creation end-to-end starting at `IncidentForm` in `client/src/IncidentForm.tsx`, through `api.create` in `client/src/api.ts`, the Vite `/api` proxy in `client/vite.config.ts`, `POST /api/incidents` in `server/src/app.ts`, `createBody` in `server/src/validation.ts`, `createIncident` in `server/src/incidents.ts`, and `Incident` in `server/src/models.ts`. Explain field normalisation, department reference checks, initial `resolvedAt` when status is `Resolved`, `201` + `Location`, and post-save navigation to `/incidents/:id` with transient notice clearing in `client/src/App.tsx`.
  - *Relevant source files:* `client/src/IncidentForm.tsx`, `client/src/api.ts`, `client/vite.config.ts`, `client/src/App.tsx`, `server/src/app.ts`, `server/src/validation.ts`, `server/src/incidents.ts`, `server/src/models.ts`.
  - *Expected objective:* Confirm end-to-end wire contract alignment between React form state, Vite proxy, Express validation, and MongoDB persistence.
  - *Independent verification:* Cross-check with `e2e/workflows.spec.ts` (`E1`) and `client/src/App.test.tsx`.
  - *Potential engineering action:* Align any UI/API error field mapping or proxy header discrepancy if discovered.
- **C04 (Stage 5 — Debugging):**
  - *Exact prompt:* Investigate either (a) D01: why a 61-emoji title bypassed a nominal 120-unit bound before the explicit `string.length` check in `server/src/validation.ts`, or (b) D05: why keeping `[location, navigate, notice]` in `useEffect` in `client/src/App.tsx` caused an update loop with `navigate(..., { replace: true })` while stripping `location.state.notice`. Cite source and propose the smallest safe correction.
  - *Relevant source files:* `server/src/validation.ts`, `server/src/tests/unit.test.ts`, `client/src/App.tsx`, `client/src/App.test.tsx`.
  - *Expected objective:* Validate root cause analysis and minimal regression-tested fixes without claiming Code0 discovered the defect.
  - *Independent verification:* Run `npm run test:unit` and inspect `docs/defect-log.md`.
  - *Potential engineering action:* Verify adjacent boundary cases (e.g. description UTF-16 limits or back/forward navigation state).
- **C05 (Stage 6 — Test review):**
  - *Exact prompt:* Review `server/src/tests/unit.test.ts` (26), `server/src/tests/integration.test.ts` (32), `client/src/App.test.tsx` (13), and `e2e/workflows.spec.ts` + `e2e/filesystem.spec.ts` (11). Identify any remaining high-value untested cases (such as orphaned `departmentId` edits over HTTP, `MongooseServerSelectionError` with `readyState === 1`, or mobile `409` conflict layout in `V1`) with source references.
  - *Relevant source files:* `server/src/tests/unit.test.ts`, `server/src/tests/integration.test.ts`, `client/src/App.test.tsx`, `e2e/workflows.spec.ts`, `e2e/filesystem.spec.ts`, `docs/release-review.md`.
  - *Expected objective:* Evaluate whether existing tests cover critical concurrency, validation, security, and responsive edge cases.
  - *Independent verification:* Compare suggestions against `docs/release-review.md` and `docs/testing-strategy.md`.
  - *Potential engineering action:* Add justified regression tests for any confirmed high-value gap post-freeze.

All actual Code0 response, verification, action, outcome, and evidence fields above remain **PENDING**. Commit references are recorded in `docs/version-history.md`. No fabricated historical Code0 usage.
