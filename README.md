# EventOps

**Event Operations and Incident Management Platform** — a local MERN application for college-event organisers to report, route, track, and resolve operational incidents in one place.

**Problem:** During college festivals and large campus events, incident reporting split across phone calls, chat groups, and verbal handoffs causes lost ownership, duplicate reports, and delayed urgent fixes. EventOps centralises incident intake, department routing, priority/status lifecycle tracking, and live operational metrics.

**Release candidate `v0.9.0` — verified technical MVP (feature freeze).** All P0 features, automated checks (**82/82 tests passing**), GitHub Actions CI, and Stage 6 independent engineering/security review are complete. Application development was explicitly approved with a documented Code0 authentication limitation. **Final assessment compliance (`v1.0.0`) remains pending genuine Code0 usage.**

## Functionality

- Database-backed dashboard with total, Open, In Progress, Resolved and Critical unresolved metrics.
- Incident creation, details, editing and confirmed deletion.
- Department assignment, priorities, status transitions and recent activity history.
- Combined literal search, department/priority/status filters and bounded pagination.
- Responsive interface, keyboard-accessible forms, loading/empty/error states and conflict recovery.
- MongoDB persistence and version checks protecting edits/deletions from stale writes.

Implementation and verification status: [process report](docs/process-report.md). Do not infer a passed check merely from a feature's presence in this list.

## Stack and architecture

React 19, strict TypeScript, Vite, Tailwind CSS, Lucide React, and React Router; native Fetch connects through a loopback `/api` proxy to Express 5, Zod, Mongoose 9, and MongoDB 8.0. Vitest, React Testing Library, Supertest, and Playwright provide verification. npm workspaces share one lockfile.

```mermaid
flowchart LR
  UI["React + TypeScript (127.0.0.1:5173)"] -->|"/api Fetch"| Proxy["Vite Loopback Proxy"]
  Proxy -->|"REST + JSON"| API["Express + Zod (127.0.0.1:3000)"]
  API -->|"Mongoose + Atomic Writes"| DB[("MongoDB 8.0 (127.0.0.1:27017)")]
```

- `client/src/`: screens, forms, controls and API client.
- `server/src/`: app factory, listener, validation, lifecycle, models and persistence.
- `e2e/`: real integrated browser workflows.
- `docs/`: contracts, decisions, demo guide, submission checklist and sanitized evidence.

[Architecture](docs/architecture.md) · [API](docs/api.md) · [Database](docs/database-design.md) · [Requirements](docs/requirements.md) · [UI](docs/ui-design.md) · [Demo guide](docs/demo-guide.md) · [Submission checklist](docs/submission-checklist.md)

## Local setup

Prerequisites: Node.js 26, npm and MongoDB Community Server 8.0. The checked lockfile pins dependencies. These are local demonstration services; use synthetic data only.

```sh
git clone https://github.com/JayaBalajiBitra/Eventops.git
cd Eventops
npm ci
cp .env.example .env
```

Edit the ignored `.env` directly. Keep HOST at `127.0.0.1`, PORT at `3000` and CLIENT_ORIGIN at `http://127.0.0.1:5173`. Set MONGODB_URI to a standard MongoDB URI for the unauthenticated loopback host `127.0.0.1`, port `27017`, database `eventops_dev`. Set MONGODB_TEST_URI separately for port `27018`, database `eventops_test`. The server intentionally rejects other targets, embedded credentials, ambiguous options and public bindings. Never paste credentials into chat or commit environment files.

Start development MongoDB explicitly, with an empty dedicated local data directory on a fresh checkout:

```sh
mkdir -p .local/mongodb/data
mongod --bind_ip 127.0.0.1 --port 27017 --dbpath .local/mongodb/data
```

Leave that terminal running. In another terminal:

```sh
npm run seed
npm run dev
```

Open **http://127.0.0.1:5173**. Use that exact host, rather than localhost, to match the API origin policy. Seeding only inserts missing canonical departments; it never replaces existing records or runs automatically at startup. No incidents are seeded automatically.

This development machine has project-local binaries in ignored `.tools`; a fresh clone needs the prerequisites above. On this machine only, `export PATH="$PWD/.tools/node/bin:$PATH"` exposes the verified local Node installation. Exact local binary commands and actual versions are in [tooling results](docs/tooling-results.md).

## Verification

Use a separate MongoDB instance with its own data directory on port 27018. `npm run db:test` starts it when the port is free, using `mongod` or MONGOD_BINARY. It refuses to modify an occupied port. Do not point tests at development data.

```sh
npm run db:test
npm run format:check
npm run lint
npm run typecheck
npm run test:unit
npm run test:integration
npm run test:e2e
npm run build
```

The browser command explicitly seeds only the isolated test database, starts dedicated API/UI processes, exercises real persistence and cleans up its own incident fixtures. Local browser tests use installed Google Chrome. On CI, Playwright installs Chromium. Run integration and browser suites sequentially because both use `eventops_test`.

### Latest verified results (2026-12-21, `v0.9.0` release candidate)

| Check | Result |
|---|---|
| `npm run format:check` | PASS |
| `npm run lint` | PASS (0 errors, 0 warnings) |
| `npm run typecheck` | PASS (`client`, `server`, `e2e`) |
| `npm run test:unit` | PASS — **39/39** (26 server + 13 client) |
| `npm run test:integration` | PASS — **32/32** (real MongoDB on `127.0.0.1:27018/eventops_test`) |
| `npm run test:e2e` | PASS — **11/11** (`B25`, `E1–E7`, `V1–V3` at `375px`, `768px`, `1440px`) |
| `npm run build` | PASS (`client/dist`, `server/dist`) |
| `npm audit --audit-level=low` | **0 vulnerabilities** |

See [testing strategy](docs/testing-strategy.md), [process report](docs/process-report.md), [release review](docs/release-review.md), and [defect log](docs/defect-log.md) for full evidence.

Build output is under `client/dist` and `server/dist`. To inspect the client build locally, use `npm run preview --workspace @eventops/client` with the configured local API running; verify its proxy/origin settings before relying on preview. Public deployment is outside this MVP.

## Evidence, AI tools and limitations

Genuine Playwright screenshots captured from the live React + Express + MongoDB stack (synthetic `[E2E-*]` data only):

![EventOps 1440px Dashboard](docs/evidence/testing/v3-1440-dashboard.png)

![EventOps 1440px Incident Queue](docs/evidence/testing/v3-1440-queue.png)

![EventOps Resolved Incident Detail and Activity History](docs/evidence/testing/e3-resolved-history.png)

![EventOps 375px Mobile Dashboard](docs/evidence/testing/v1-375-dashboard.png)

Additional verified captures: [E1 Created detail](docs/evidence/testing/e1-created-detail.png) · [E7 Form validation](docs/evidence/testing/e7-validation.png) · [768px Dashboard](docs/evidence/testing/v2-768-dashboard.png) · [768px Queue](docs/evidence/testing/v2-768-queue.png) · [768px Detail](docs/evidence/testing/v2-768-detail.png) · [375px Queue](docs/evidence/testing/v1-375-queue.png) · [375px Detail](docs/evidence/testing/v1-375-detail.png) · [1440px Detail](docs/evidence/testing/v3-1440-detail.png).

**AI development tool disclosure:** Initial planning, Stage 3 backend, and Stage 4/5 frontend/E2E implementation were authored with Codex; after Codex usage credits were exhausted, Antigravity completed handover verification, Stage 6 independent review fixes, CI verification, and Stage 7 release preparation (see [handover report](docs/agent-handover.md)). **Code0 (`frigga.code0` `2.3.6+54`)** remains blocked on browser authentication (root cause unconfirmed; support email sent to `hello@frigga.cloud`), so 0/5 genuine Code0 checkpoints are complete ([prepared checkpoints](docs/code0-usage.md) · [recovery report](docs/code0-auth-recovery.md)). Neither Codex nor Antigravity substitutes for mandatory Code0 assessment evidence.

No authentication or authorization, no public write API, no department administration and no durable audit archive. History retains the most recent 100 entries; deletion removes it. Other local processes are trusted. Search and offset pagination are bounded for a small demonstration; external department edits are unsupported. See [limitations](docs/limitations.md).

## Version control and assessment

The source repository was already public and its visibility is unchanged. Conventional Commits and verified milestone tags preserve progression: `v0.1.0` (approved foundation), `v0.3.0` (incident API backend), `v0.5.0` (integrated application), and `v0.9.0` (release candidate). No final `v1.0.0` assessment release will be tagged until mandatory genuine Code0 evidence and final user approval are complete. No assessment is submitted automatically.
