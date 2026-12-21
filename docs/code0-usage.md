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

- C01: Read server/src/main.ts, app.ts, config.ts, database.ts and models.ts. Explain startup versus app factory, request policy, route/domain/storage responsibilities and actual MongoDB boundaries. Independently trace imports and health query.
- C02: Trace POST /api/incidents in server/src/app.ts through validation.ts, incidents.ts and models.ts. Explain required/unknown fields, department reference verification, creation/history timestamps and controlled errors. Compare with actual API integration tests and stored document.
- C04 candidate actual defect D01: A 61-emoji title bypassed a nominal 120-unit bound before the explicit JavaScript string.length check. Inspect server/src/validation.ts and src/tests/unit.test.ts; explain the test and contract semantics, and check description/optional-label boundaries. Verify with actual current tests; do not claim Code0 discovered the defect.
- C03: Trace incident creation end-to-end starting at `IncidentForm` in `client/src/IncidentForm.tsx`, through `api.create` in `client/src/api.ts`, the Vite `/api` proxy in `client/vite.config.ts`, `POST /api/incidents` in `server/src/app.ts`, `createBody` in `server/src/validation.ts`, `createIncident` in `server/src/incidents.ts`, and `Incident` in `server/src/models.ts`. Explain field normalisation, department reference checks, initial `resolvedAt` when status is `Resolved`, `201` + `Location`, and post-save navigation to `/incidents/:id` with transient notice clearing in `client/src/App.tsx`. Independently verify against `e2e/workflows.spec.ts` (E1).
- C04 candidate actual defect D05: Inspect `client/src/App.tsx` notice consumption (`useRef` keyed on `location.key` plus functional `setNotice` updater) and explain why keeping `[location, navigate, notice]` in `useEffect` caused an update loop with `navigate(..., { replace: true })` while stripping `location.state.notice`. Verify against `client/src/App.test.tsx`.
- C05: Review `server/src/tests/unit.test.ts` (26), `server/src/tests/integration.test.ts` (32), `client/src/App.test.tsx` (13), and `e2e/workflows.spec.ts` + `e2e/filesystem.spec.ts` (11). Identify any remaining high-value untested paths (such as orphaned `departmentId` edits over HTTP, `MongooseServerSelectionError` with `readyState === 1`, or mobile `409` conflict layout in `V1`). Compare findings against `docs/release-review.md` and `docs/testing-strategy.md`.

All actual Code0 response, verification, action, outcome, and evidence fields above remain **PENDING**. Commit references are recorded in `docs/version-history.md`. No fabricated historical Code0 usage.
