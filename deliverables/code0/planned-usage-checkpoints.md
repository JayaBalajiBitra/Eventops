# Planned Code0 Usage Checkpoints & Alternative Workflows

All actual interaction fields remain **PENDING** (`0 / 5` completed) until genuine Code0 authentication succeeds.

## Primary Checkpoints (`C01–C05`, from `docs/code0-usage.md`)
- **C01 (Architecture):** Analyse `server/src/main.ts`, `app.ts`, `config.ts`, `database.ts`, `models.ts` — startup vs app factory, request policy, MongoDB boundaries.
- **C02 (Validation):** Trace `POST /api/incidents` through `app.ts`, `validation.ts`, `incidents.ts`, `models.ts` — Zod `strictObject`, department FK check, timestamps.
- **C03 (Cross-File Flow):** Trace `IncidentForm.tsx` → `api.ts` → `vite.config.ts` → `app.ts` → `incidents.ts` → `models.ts` → transient notice handling in `App.tsx`.
- **C04 (Debugging):** Investigate `D01` (UTF-16 emoji length in `validation.ts`) or `D05` (`App.tsx` `useEffect` notice loop fix).
- **C05 (Test Review):** Review `unit.test.ts` (26), `integration.test.ts` (32), `App.test.tsx` (13), and `e2e/*.spec.ts` (11) for remaining gaps.

## Alternative Official Code0 Workflows (If Auth Succeeds While Codex Credits Are Exhausted)
If Frigga sign-in succeeds, CodeZero supports non-Codex official workflows that still produce genuine, verifiable repository evidence:
1. **Code Graph & Repository Browsing:** Index `JayaBalajiBitra/Eventops` and inspect dependency edges across `client/src/` and `server/src/`.
2. **Git Tree & Feature Mapping:** Map `v0.3.0` → `v0.5.0` → `v0.9.0` commits to P0 feature modules.
3. **Function Tracing:** Trace `createIncident`, `editIncident`, and `planEdit` call chains.
4. **OpenRouter Integration (if configured/permitted):** Run `C01–C05` using an approved OpenRouter model inside CodeZero and verify every claim against source code.
