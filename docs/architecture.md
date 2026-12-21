# EventOps architecture

Local demonstration · implementation **NOT STARTED** · application checks **NOT EXECUTED**.

## System boundary

One React client, one modular Express application and one MongoDB database per environment. The same application factory supports real HTTP requests and integration tests.

```mermaid
flowchart TD
  User[Operator] --> UI[React + TypeScript]
  UI -->|Native Fetch, same-origin /api| Proxy[Vite on loopback]
  Proxy -->|REST + JSON| API[Express on Node.js]
  Test[Supertest] --> API
  API --> Policy[Host, origin, body limits]
  Policy --> Routes[Routes + Zod validation]
  Routes --> Controllers[Controllers]
  Controllers -->|Lifecycle and metrics| Services[Business services]
  Controllers -->|Simple reads| Models[Mongoose models]
  Services --> Models
  Models --> DB[(MongoDB)]
  Routes -.-> Errors[Central error middleware]
  Controllers -.-> Errors
  Services -.-> Errors
```

## Responsibilities and decisions

| Boundary | Responsibilities | Trade-off |
|---|---|---|
| Root | npm workspaces for client and server, one lockfile, root scripts, browser tests in e2e and GitHub Actions after approval | One setup path. Verify workspace scripts from a clean checkout. |
| Client | Vite, React, strict TypeScript, Tailwind CSS, selected Lucide React icons. Pages compose features and shared controls. React Router handles detail/edit links, browser history, query state and deep-link refresh. | Route ownership avoids a global store. Browser entry points need history fallback. |
| Client data | Small native Fetch wrapper, typed [wire shapes](api.md), page-owned state and focused hooks only for reused reads. Resolve department IDs from the read-only directory. | Avoid duplicate client caches. Re-read on navigation, success and explicit retry. |
| Server boot | Configuration module validates environment. Listener handles connection lifecycle, retries, signal shutdown and bounded readiness. Separate Express factory registers policy, routes, handlers and final errors without opening a port. | Allows real app testing and safe 503 responses during outages. |
| HTTP layer | Routes select strict Zod schemas for params, query, headers as applicable and body. Controllers delegate writes, map documents to public projections and choose statuses. | Types alone cannot validate network data. Centralise common error mapping. |
| Domain and storage | Services own lifecycle comparisons, conditional writes and dashboard aggregation. Models define persistence constraints and indexes. Simple directory reads need no service wrapper. | Embedded history gives single-document consistency but ages out. See [database design](database-design.md). |
| Tests | Vitest, Supertest, React Testing Library, Playwright and isolated MongoDB. ESLint, Prettier, strict type checks and builds gate changes. | More setup than in-memory stubs, with actual persistence evidence. |

Create directories when their first implementation exists. Avoid separate repository wrappers, a shared package, parallel schemas for each screen, extra UI frameworks and speculative hooks. Verify dependency versions, runtime requirements, peer compatibility and advisories before selecting stable releases. Commit one reproducible lockfile with the implementation. Package versions remain pending.

## Request and data flow

```mermaid
sequenceDiagram
  actor U as Coordinator
  participant C as React
  participant A as Express
  participant M as MongoDB
  U->>C: Open incident and edit status
  C->>A: GET detail
  A->>M: Read by validated ID
  M-->>A: Stored incident
  A-->>C: Detail and version
  C->>A: PATCH changed fields with version
  A->>A: Validate and allowlist
  A->>M: Read current state and check department
  A->>A: Compare version, derive changes and times
  A->>M: Conditional atomic update with history
  alt Applied
    M-->>A: Updated document
    A-->>C: 200 detail
    C-->>U: Confirm and show history
    C->>A: GET dashboard on return
    A->>M: Aggregate persisted records
    M-->>A: Counts and recent rows
    A-->>C: 200 dashboard
  else Conditional miss
    A->>M: Check continued existence
    A-->>C: 409 changed or 404 removed
    C-->>U: Keep draft and offer review
  end
```

Each incident references one department and embeds recent activity. Creation validates the reference before a single insert. Listing applies filters before count and pagination. New searches cancel obsolete reads and ignore late results. Delete requires confirmation, a current revision and an acknowledged result. Parse no JSON for 204. Never assume a timed-out write failed to persist. Check actual state before retrying.

## Security, failures and operation

- Use ignored local environment files and the [placeholder template](../.env.example). Keep database variables server-only. Validate the exact database for each mode before connecting. Development uses 127.0.0.1:27017 and tests use a separate disposable listener on 127.0.0.1:27018. Use only synthetic data and least privilege. Prefer read-only inspection credentials.
- Proposed defaults bind both servers to 127.0.0.1 only, Vite on 5173 and Express on 3000. Reject non-loopback configuration. Use a relative /api proxy with the target Host rewritten to the loopback API address and original Origin preserved. Validate expected Host at each listener. Restrict browser origins to the exact configured CLIENT_ORIGIN. Reject foreign and null origins, including on preflight, without wildcard CORS. Allow only required methods and Content-Type and X-Incident-Version for permitted preflights. Same-origin GET may omit Origin. Originless local test clients are trusted. Reject cross-site browser writes using request metadata even if Origin is absent.
- Restrict Vite to the client root and the minimal dependency files needed for development. Keep strict filesystem restrictions, use a dedicated client public directory, and deny workspace parent traversal, .tools, .local, environment files, server configuration, private evidence and hidden repository metadata. Never serve the workspace as a static root. Expose no secrets in bundled assets or source maps.
- There is no authentication. Other local processes can access the API. Do not publish a listener, create a tunnel, expose a LAN binding or use sensitive records. Public GitHub source is separate from application hosting.
- Validate before database access. Cap bodies at 32 KiB. Use only predefined filters, projections and updates. Treat entered text as plain text throughout. Never inject raw markup. Do not log bodies, secrets, connection strings, query contents or client stack traces.
- Reject invalid boot configuration before listening. With valid configuration but no database, expose health, disable buffered writes, bound connection attempts and return controlled 503 for database routes until recovery. Verify readiness with a live ping. Forward parse, validation, conflict and database errors through a single JSON mapper. Log sanitised operation, status and failure category locally. Map unexpected errors to a generic 500.
- Record real dependency and secret scan results before release. Verify keyboard use, browser behaviour and data persistence through the [test plan](testing-strategy.md). Local demonstration only, with no production availability or identity guarantees.
