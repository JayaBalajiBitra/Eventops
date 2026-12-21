# Changelog

## [0.9.0] - 2026-12-21

Release candidate — full-stack EventOps MVP verified after independent Stage 6 review (`v1.0.0` withheld pending mandatory genuine Code0 evidence).

### Added

- Responsive React + TypeScript + Vite + Tailwind operations console (`client/src/`): Dashboard, Incidents queue with combined literal search/filtering/pagination, Incident detail with newest-first activity history, read-only Departments overview, shared Create/Edit form with conflict reconciliation, and accessible native delete confirmation dialog.
- Real-browser Playwright E2E suite (`e2e/workflows.spec.ts`, `e2e/filesystem.spec.ts`) covering `B25`, `E1–E7`, and `V1–V3` at `375px`, `768px`, and `1440px`, plus 12 genuine synthetic screenshots in `docs/evidence/testing/`.
- GitHub Actions quality workflow (`.github/workflows/quality.yml`) with least privileges, SHA-pinned actions, and isolated MongoDB 8.0.40 service container.
- Handover and review records: `docs/agent-handover.md`, `docs/release-review.md`, updated `docs/requirements.md`, `docs/process-report.md`, `docs/defect-log.md`, `docs/code0-usage.md`, `docs/limitations.md`, and `README.md`.

### Fixed

- D02 (M1): Submit-time `404` on edit form now offers `"Back to incidents"` and routes Cancel to the queue instead of retrying the deleted record.
- D03 (M2) & D05: Transient success notices are consumed once per `location.key`, stripped from browser history state to prevent replay on refresh/Back/Forward, and cleared on navigation without `useEffect` loops.
- D04 (M3): `client/vite.config.ts` enforces `1 <= port <= 65535` on `VITE_API_TARGET`.
- Low review hardening: reconciliation panel focus/ARIA & mobile button wrapping (L1), `X-Content-Type-Options: nosniff` header (L2), `"Unassigned"` history label consistency (L3), explicit `type="button"` (L4), `rel="noopener noreferrer"` (L8), and expanded HTTP integration checks (L6).

### Verification

- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build` — PASS.
- 26 server unit + 13 client unit = 39/39 unit tests — PASS.
- 32/32 real-MongoDB integration tests (`127.0.0.1:27018/eventops_test`) — PASS.
- 11/11 Playwright Chrome E2E tests — PASS.
- `npm audit --audit-level=low`: 0 vulnerabilities; secret & workstation-path scan: 0 matches.

### Known limitations

- **Code0 authentication (`frigga.code0` `2.3.6+54`) remains BLOCKED**; 0/5 genuine Code0 checkpoints completed. Final assessment release (`v1.0.0`) awaits genuine Code0 usage.
- Local synthetic demo only — no authentication, public API deployment, or P1 features.

## [0.3.0] - 2026-12-21

Incident management backend.

### Added

- Strict TypeScript npm workspace foundation and reproducible lockfile.
- Guarded local MongoDB, additive department seed, eight REST endpoints and controlled request/error policies.
- Incident lifecycle, atomic bounded history, optimistic concurrency, combined search/filter/pagination and persisted dashboard metrics.

### Verification

- 26 backend unit and 31 real-MongoDB integration tests passed.
- Backend typecheck, lint, format and build passed; live health/directory reads and API restart persistence passed.

### Fixed

- D01: explicit UTF-16 text length validation after emoji boundary regression test.

### Known limitations

- Frontend/browser milestone and independent implementation review still pending at this checkpoint.
- Code0 authentication/evidence unresolved; no final assessment release.

## [0.1.0] - 2026-12-21

Engineering foundation approved with documented Code0 limitation.

### Added

- EventOps planning specifications, project skills and workspace configuration.

### Verification

- See docs/environment-report.md and docs/process-report.md for actual results.
- Application verification: NOT EXECUTED; application implementation NOT STARTED.

### Known limitations

- Code0 authentication remains blocked; genuine development usage pending. User explicitly permits application development; final assessment compliance remains incomplete.
