# Stage 6 independent engineering and security review

Date: 2026-12-21 (following Codex → Antigravity handover).  
Reviewer: Separate read-only `research` subagent (inheriting session model, Gemini Helium High; no model switch claimed).  
Scope: `server/src/`, `server/src/tests/`, `client/vite.config.ts`, `client/src/`, `e2e/`, `scripts/`, `.github/workflows/quality.yml`, `.gitignore`, `.env.example`, package manifests, and planning contracts.

## Verdict

**PASS WITH MINOR NOTES** (0 Critical, 0 High, 3 Medium fixed, 12 Low reviewed — key items fixed, remaining observations documented).

Release readiness for the technical MVP (`v0.9.0` release candidate) passes. **Final assessment compliance (`v1.0.0`) remains BLOCKED** pending 3–5 genuine user-run Code0 activities.

## Findings and dispositions

| ID | Severity | Location | Finding | Disposition |
|---|---|---|---|---|
| M1 | Medium | `client/src/IncidentForm.tsx` | Submit-time `404` on edit form offered "Review current detail" and Cancel to deleted `/incidents/:id` instead of "Back to incidents" | **FIXED.** Added `missingRecord` handling (`failure.status === 404`) rendering "Back to incidents" and pointing Cancel to `queue`. Regression test added in `client/src/App.test.tsx`. |
| M2 | Medium | `client/src/App.tsx` | `location.state.notice` persisted in browser history state and replayed on refresh/Back/Forward | **FIXED.** Consumed `notice` once per `location.key` via `consumed` ref, stripped `notice` from history state via `replace: true`, and cleared via functional updater on route change. Regression test added in `client/src/App.test.tsx`. |
| M3 | Medium | `client/vite.config.ts` | `VITE_API_TARGET` regex accepted out-of-range TCP ports `65536–99999` | **FIXED.** Captured port group and enforced `1 <= targetPort <= 65535`. Verified `http://127.0.0.1:99999` throws. |
| L1 | Low | `client/src/IncidentForm.tsx`, `client/src/styles.css` | Conflict reconciliation panel lacked focus move, `role="status"`, and wrappable button styling at 375 px | **FIXED.** Added `role="status"`, `aria-label="Review current values"`, `tabIndex={-1}`, focus on arrival, and `white-space: normal` on `.reconciliation .button`. |
| L2 | Low | `server/src/app.ts` | Missing `X-Content-Type-Options: nosniff` header | **FIXED.** Added header on API policy middleware; asserted in `server/src/tests/integration.test.ts`. |
| L3 | Low | `client/src/IncidentDetail.tsx` | Activity history showed `"Not specified"` for null `assignedTo` while metadata showed `"Unassigned"` | **FIXED.** History formats null `assignedTo` as `"Unassigned"`. Regression test added in `client/src/App.test.tsx`. |
| L4 | Low | `client/src/IncidentDetail.tsx` | Missing `type="button"` on `"Review current record"` button | **FIXED.** Added explicit `type="button"`. |
| L5 | Low | `e2e/filesystem.spec.ts` | `mkdir(..., { recursive: true })` cleanup assumes only one missing segment | Noted (safe with current workspace layout). |
| L6 | Low | `server/src/tests/integration.test.ts` | Minor edge-case HTTP integration coverage notes | **PARTIALLY ADDED.** Added HTTP integration test for `nosniff`, whitespace-only `q=%20%20`, and unpaired surrogate JSON body (`400`). Remaining edge cases (orphaned department edit over HTTP, `MongooseServerSelectionError` with `readyState === 1`) noted as non-blocking. |
| L7 | Low | `server/src/app.ts` | Empty `Access-Control-Request-Headers` fails closed (`403`); invalid query on unknown route returns `400` | Accepted as safe fail-closed behavior. |
| L8 | Low | `client/src/IncidentForm.tsx` | Explicit `rel="noopener noreferrer"` on `target="_blank"` link | **FIXED.** Added `rel="noopener noreferrer"`. |
| L9 | Low | `client/src/styles.css` | `.page-header h1:focus { outline: none; }` suppresses ring on programmatic heading focus | Accepted standard a11y pattern. |
| L10 | Low | `client/src/IncidentDetail.tsx` | Delete dialog keeps confirm disabled after error until reviewing current record | Accepted intentional safeguard against blind retry on uncertain writes. |
| L11 | Low | `docs/*.md` | Planning-baseline `NOT STARTED` / `NOT EXECUTED` markers stale | **FIXED.** Updated `docs/requirements.md`, `docs/limitations.md`, `docs/process-report.md`, `docs/defect-log.md`, `docs/code0-usage.md`, `docs/version-history.md`, `CHANGELOG.md`, and `README.md`. |
| L12 | Low | `docs/evidence/testing/*.png` | Verify screenshots contain synthetic data only before commit | **VERIFIED.** All 12 recaptured screenshots inspected visually — synthetic `[E2E-*]` data only, no credentials or personal data. |

## Verified security & integrity controls

- Loopback-only binding (`127.0.0.1`), strict `Host`, `Origin`, `Sec-Fetch-Site`, and preflight checks; no wildcard CORS.
- `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `x-powered-by` and `etag` disabled.
- 32 KiB JSON body limit, `application/json` enforcement, `z.strictObject` validation, duplicate query key rejection, escaped literal search regex (no ReDoS / NoSQL operator injection).
- Safe error mapping without stack traces, raw rejected values, or connection URIs.
- Strict Vite `fs.strict` allowlist `[client/, node_modules/]`, deny list, and live `B25` sentinel refusal test.
- Atomic conditional MongoDB writes keyed on `{ _id, __v }`, `$inc: { __v: 1 }`, bounded `$slice: -100` activity history, single-clock resolution timestamps, and additive `$setOnInsert` seeding.
- Repeated `eventops_test` (`127.0.0.1:27018`) guards across config, database, integration, and Playwright configs.
- `npm audit --audit-level=low`: **0 vulnerabilities**.
- Tracked/untracked/history secret and workstation-path scan: **0 matches**.
- GitHub Actions workflow uses `permissions: contents: read`, `persist-credentials: false`, SHA-pinned actions, and isolated MongoDB 8.0.40 service container.

## Post-fix re-verification (2026-12-21)

- `npm run format:check` — PASS
- `npm run lint` — PASS (0 errors, 0 warnings)
- `npm run typecheck` — PASS (`client`, `server`, `e2e`)
- `npm run test:unit` — PASS (26 server + 13 client = 39/39)
- `npm run test:integration` — PASS (32/32 on real MongoDB `127.0.0.1:27018/eventops_test`)
- `npm run test:e2e` — PASS (11/11 on real React + Express + MongoDB + Chrome)
- `npm run build` — PASS (`client/dist`, `server/dist`)
- `VITE_API_TARGET=http://127.0.0.1:99999` — PASS (rejected as expected)
