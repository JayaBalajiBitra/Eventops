> Revised authorization: user approved build on 21 December 2026 despite the Code0 blocker. Development may proceed; genuine Code0 use remains mandatory for final assessment compliance. Deadline confirmed 23:00 IST today. This supersedes the earlier auth dependency in this planning baseline. Execution targets: backend 40m, frontend40m, testing25m, review10m, release preparation15m; retain verification even if targets slip.

# Stage gates and delivery plan

Planning baseline. The [process report](process-report.md) records actual progress, evidence and blockers. All implementation stages are **NOT STARTED** and all application checks are **NOT EXECUTED**. The gates below describe future acceptance.

## Time and priorities

The eight targets total 185 minutes, including 40 for preparation and 145 after approval. Reserve another 45–90 minutes for dependency compatibility, real user Code0 sessions, database isolation, CI, defects, verification and release. This gives 230–275 minutes before any additional external delays. Recalculate from the actual clock and remaining stages at each exit. The hiring process concludes before 22 December 2026. Confirm the actual submission cutoff separately. Preserve time for the other assessments without starting them here.

The assessment weights technical implementation 25%, code quality 20%, problem solving 15%, genuine AI tool use 15%, functionality and testing 10%, GitHub and documentation 10%, and independent understanding 5%. Work in verifiable increments. Preserve every P0 and mandatory gate. Cut optional tools, visual polish and abstractions first. Escalate schedule risk early and obtain approval before reducing P0.

## Stages 0–2 · preparation

| Stage and target | Dependencies | Work and deliverables | Acceptance and exit gate |
|---|---|---|---|
| 0 · Environment, 15 min | Authorised project workspace | Audit before changes. Configure essential extensions, trusted integrations, eight project skills, editor guidance, Git and secret exclusions. Check Node, npm, Git, Codex, Code0 onboarding, MongoDB, test execution and browser capability. Record actual results in the [environment report](environment-report.md). | All mandatory capabilities verified, optional gaps documented. Mandatory failures block dependent implementation. Continue independent planning. |
| 1 · Requirements, 10 min | Both assessment briefs and workspace inventory | Freeze scope, record users, flows, rules and acceptance. Produce [traceability](requirements.md) and [risk register](risk-register.md). | Every assessment obligation and P0 has an owner component and verification path. Clarify any missing requirement. |
| 2 · Design, 15 min | Requirements baseline | Complete [architecture](architecture.md), [database](database-design.md), [API](api.md), [UI](ui-design.md), [tests and security](testing-strategy.md), roadmap, evidence templates and independent planning review. | Reconcile contracts and test IDs. Correct critical design flaws. Record reviewer findings, remaining risks and actual readiness verdict. |

**Stop after Stage 2.** No scaffolding, application dependency installation or feature implementation until mandatory blockers are resolved and the user explicitly says **APPROVED — START EVENTOPS BUILD**. An approved plan alone cannot resolve missing environment capabilities.

## Stages 3–7 · future work

### 3 · Backend · 40 min · NOT STARTED

- Depends on readiness, exact approval, authenticated Code0 and verified MongoDB availability. Provision the isolated test instance during this stage before any database tests. Verify supported Node, package engines, peer dependencies and advisories against current documentation before selecting mutually compatible stable versions.
- Initialise npm workspaces, lockfile, strict TypeScript, lint, formatting and root scripts. Set up Express factory and listener, environment validation, local request policy, database connection, health and controlled errors. Establish separate test listener and database guards first.
- Deliver schemas, indexes, explicit additive seed, department directory, incident CRUD, search, combined filters, bounded pagination, versioned atomic history, resolution logic and dashboard aggregation. Add pure rule tests and API tests alongside each behaviour.
- Prompt the user for [C01 and C02](code0-usage.md) when source paths and incident creation are inspectable. For C01 identify which layers actually exist at this revision. Verify references against real files and calls. For C02 compare suggestions with invalid and successful database-backed requests.
- **Exit** only after backend type, lint, build, unit and integration checks pass on real MongoDB. Verify B01–25 server behaviour, reserving client-serving checks for Stage 4. Record scripts, versions, outcomes and failures.

### 4 · Frontend · 40 min · NOT STARTED

- Depends on stable Stage 3 contracts. Deliver Vite proxy and file boundaries, shell, navigation, shared controls and fetch handling. Connect dashboard, queue, filters, directory, forms, detail, timeline and delete confirmation in that order.
- Build loading, empty, conflict, validation and error paths with each view. Check keyboard access, responsive layouts and write recovery. Add component tests as each flow lands.
- Trigger C03 as soon as a real creation succeeds from the form. Trace UI, request, handler, persisted ID and returned detail independently.
- **Exit** after the full incident lifecycle and refresh persistence work through the real UI. Verify component checks, browser smoke, Vite access restrictions and all P0 controls.

### 5 · Testing and debugging · 30 min · NOT STARTED

- Depends on integrated client and API. Run the [full strategy](testing-strategy.md), including B01–25, F01–09, E1–5, V1–3, M1 and Q1–2. Configure GitHub Actions with isolated MongoDB and least permissions. Review actual CI results separately from local runs.
- Reproduce defects, capture evidence, isolate causes, fix minimally and add regressions. Use C04 for a genuine observed defect or investigated edge case. Compare diagnosis to the reproduction and rerun. Leave pending without a genuine investigation.
- **Exit** after mandatory checks pass, critical and high issues are resolved, regression evidence is preserved and remaining limitations are disclosed.

### 6 · Independent engineering review · 15 min · NOT STARTED

- Depends on Stage 5 and a reviewable revision. Use a separate reviewer if available, otherwise a distinct review pass. Inspect actual source, architecture, lifecycle logic, reference integrity, atomicity, security, UI, accessibility, tests, dependencies, documentation and Code0 records.
- Trigger C05 with the actual tests present. Compare its suggested gaps to the suite and add justified coverage. Record critical, high, medium and low findings with reason, fix and disposition. Rerun affected checks and the complete suite after corrections.
- **Exit** requires APPROVE or APPROVE WITH DOCUMENTED LIMITATIONS, with no unresolved critical/high finding or failed P0. Otherwise return to the affected stage.

### 7 · Documentation and release · 20 min · NOT STARTED

- Depends on accepted review. Complete README and API documentation against the final revision. Include problem, features, stack, architecture, setup, environment, execution, screenshots or demo, test results, limitations and 3–5 verified user Code0 activities. Verify each genuine prompt, response, action and independent conclusion against sanitised evidence. Rehearse explaining a request and a defect without AI assistance.
- Run Q1–4 and M1 on the candidate, including clean setup, production build, manual persistence, security scans, accurate links and real demo evidence. Inspect tracked files, history, metadata, licensing, private correspondence and screenshots before any push.
- Preserve the existing public repository's visibility. Verify authorised remote commit and anonymous access. Obtain separate final release approval. Prepare a submission email draft only. Never submit automatically.
- **Exit** requires functional, tested, documented, independently reproducible public source, no unresolved critical/high defects or unverified claims and complete user evidence.

## Operating rules

At each gate record files, tasks, revision, actual commands, results, defects, corrections and decision in the process report. Follow [routing guidance](model-routing.md) and the [version history](version-history.md). For every Code0 checkpoint provide the user the exact suggested prompt at that stage, verification steps and sanitised evidence filename. Only the user's actual interaction counts.

Planned milestones are v0.1.0 approved foundation, v0.2.0 backend foundation, v0.3.0 incident API, v0.4.0 frontend foundation, v0.5.0 integrated application, v0.6.0 quality, v0.9.0 release candidate and v1.0.0 final assessment release.

Use meaningful incremental Conventional Commits for planning, backend foundation, incident API, dashboard, integrated workflows, regression checks, verified fixes and final documentation. Follow actual milestones. Review the staged diff before normal authorised pushes, verify the remote revision afterward and never force-push. Do not create v0.1.0 before foundation approval or later tags before their gates. Any change to release approval or repository visibility requires explicit authorisation.
