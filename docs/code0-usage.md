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

C03/C05 source mapping will be added once frontend integration and full tests are verified. Commit references are populated in the next logical milestone update. No fabricated historical Code0 usage.
