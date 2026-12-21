# EventOps requirements

**Event Operations and Incident Management Platform** · Software Developer Intern assessment · `v0.9.0` release candidate. All P0 requirements and automated checks are implemented and passing; **AR-04 (genuine Code0 evidence) remains BLOCKED** pending user-run Code0 activities.

## Problem, users and objective

Festival operations split across calls, chat and verbal instructions lose ownership, duplicate reports and delay urgent fixes. Give organisers a single view of unresolved work, department coordinators a searchable queue, volunteer coordinators an assignment record and operations leads a way to verify resolution. Success means a coordinator can report a problem, find it again, hand it off, resolve it and confirm both its history and the new totals after refresh.

## Frozen scope and assumptions

The matrix covers all 18 P0 features. The demonstration runs locally against real MongoDB with synthetic data only. One trusted operator may have multiple tabs open. Users are personas with identical access. There are no accounts, identity guarantees or role checks. Keep all write access on loopback. The designated GitHub repository is already public. Preserve visibility, review every staged change for safe public disclosure and obtain final release approval. Public application hosting is unnecessary.

- Six fixed departments are seeded explicitly. The overview is read-only. Assignment is to a department with an optional synthetic person or team label.
- Search helps find duplicates. Similar titles are allowed. There is no automated deduplication, live subscription, permanent audit trail or recovery after confirmed deletion.
- CSV export, additional analytics, theme switching and advanced sorting are P1 and require approval. No department administration, payments, chatbot, notifications, WebSockets, microservices, Kubernetes, complex deployment or decorative motion.
- The developer submission takes priority. Retain observations from genuine Code0 use for later assessments without starting those assessments here. No feature work until the readiness gate and explicit build approval.

## Workflows

1. Open dashboard → report incident → select department and priority → save → inspect detail and creation history.
2. Search and combine filters → open a match → assign a team → move to In Progress → resolve → review changes → return to dashboard. If work resumes, reopen to Open or In Progress.
3. Review departments and descriptions. Inspect an incident before deletion → cancel to preserve it or confirm → verify absence and updated totals.
4. Correct invalid fields in place. Keep input after a failed request. Reload on conflicts, check uncertain writes before retrying, and offer a path back from missing records. See [UI states](ui-design.md).

## Traceability matrix

P0 denotes required product or quality work. Required denotes submission obligations. Test references are defined in the [test plan](testing-strategy.md). The [API](api.md) and [database](database-design.md) define exact validation, projection and write semantics.

| ID | Description | Priority | Implementation component | Verification | Acceptance criterion | Current status |
|---|---|---|---|---|---|---|
| FR-01 | Report incident | P0 | Form, POST, model | B03–05, E1 | Valid report returns 201 and reloads with server ID and creation event | PASS |
| FR-02 | List incidents | P0 | Queue, GET collection | B09–10, E2 | Newest first with bounded pages, stable ties and count | PASS |
| FR-03 | Inspect detail | P0 | Detail, GET by ID | B08, E1 | All fields, times and history visible, unknown resource handled | PASS |
| FR-04 | Edit incident | P0 | Edit form, PATCH | B12–17, E3 | Only valid changes persist, stale versions cannot overwrite | PASS |
| FR-05 | Delete incident | P0 | Confirmation, DELETE | B18–19, E5 | Cancel writes nothing, confirmation removes one record and its history | PASS |
| FR-06 | Search and filter together | P0 | Queue controls, query validation | B10–11, E2 | Literal query intersects department, priority and status across pages | PASS |
| FR-07 | Assign department | P0 | Departments overview, selector, reference check | B02, B07, E1 | Seeded names and descriptions load, only existing departments accepted | PASS |
| FR-08 | Manage priority and status | P0 | Form, lifecycle service | B06, B13–15, E3 | Allowed values persist, resolution times follow BR-09–11 | PASS |
| FR-09 | Review history | P0 | Embedded events, timeline | B12–17, F09, E3 | Each actual field change has one dated entry in the retained window | PASS |
| FR-10 | Monitor persisted statistics | P0 | Dashboard aggregate and page | B20–21, F01, E5 | Five metrics and latest records match independent database inspection | PASS |
| FR-11 | Recover from async states | P0 | All data views, feedback | F02–08 | Loading, empty, failure, success and retry are distinguishable | PASS |
| FR-12 | Validate inputs | P0 | Forms, request schemas, models | B04–08, B22, F03 | Server independently rejects invalid writes, UI names offending fields | PASS |
| FR-13 | Persist across refresh | P0 | MongoDB, route reads | E4, M1 | Browser refresh and API restart retain changes | PASS |
| NFR-01 | Responsive workflow | P0 | Shell, queue, forms | V1–3 | Complete lifecycle at 375, 768 and 1440 px without page overflow | PASS |
| NFR-02 | Maintainability | P0 | Client and server boundaries | Q1, review | Strict types, lint, formatting, build and responsibility review succeed | PASS |
| NFR-03 | Controlled errors | P0 | Error middleware, fetch wrapper | B01, B23–24, F04 | Predictable status and safe message, no stack or false success | PASS |
| NFR-04 | Safe queries | P0 | Validators, persistence service | B11, B22, Q2 | Only allowed fields and scalar filters reach predefined operations | PASS |
| NFR-05 | Accessible forms | P0 | Form, confirmation, navigation | F03, F06, V1–3 | Keyboard completion, visible focus, labelled controls and announced errors | PASS |
| NFR-06 | Reproducible install | P0 | Root scripts, lockfile, README | Q3 | Clean setup builds, seeds and runs from documented steps | PASS (CI pending push) |
| NFR-07 | Local security | P0 | Config, listener, browser policy | B25, Q2 | Loopback and origin restrictions verified, no sensitive material exposed | PASS |
| AR-01 | MERN implementation | Required | React → Express on Node → MongoDB | E1–5, M1 | Working end-to-end data flow through all four technologies | PASS |
| AR-02 | Public GitHub source | Required | Release repository | Q4 | Anonymous viewer can read and clone the approved release revision | PASS (already public) |
| AR-03 | Testing documentation | Required | README, process report, evidence | Q3–4 | Commands, actual outcomes, defects, regressions and gaps recorded | PASS |
| AR-04 | Genuine Code0 work | Required | User, extension, evidence log, README | C01–05, Q4 | 3–5 authentic activities with prompt, response, verification, action and outcome | BLOCKED (0/5; auth unresolved) |
| AR-05 | Screenshots or demo | Required | README, evidence | Q4 | Actual app shows major workflows with synthetic data and valid links | PASS |
| AR-06 | Known limitations | Required | README, limitations | Q4 | Security boundaries, retained history, scale and unresolved gaps disclosed | PASS |
| AR-07 | Complete handoff | Required | README, walkthrough | Q3–4 | Name, problem, features, stack, architecture, install, env, run, tests, demo, limits and Code0 experience explained | READY (pending AR-04) |

## Business rules and edge acceptance

Every failed validation below must leave the document, history and timestamps unchanged. All rules are implemented and verified by automated unit/integration/E2E tests (see [process report](process-report.md)).

| ID | Acceptance and edge case | Verification |
|---|---|---|
| BR-01 | Title required on creation, 1–120 trimmed units. Missing or 121 fails. Omission in PATCH retains value. | B04 |
| BR-02 | Description required on creation, 1–2000 trimmed units. Null or 2001 fails. | B04 |
| BR-03 | Trim before validation. Blank required fields fail, blank optional labels clear to null. | B05 |
| BR-04 | Require Low, Medium, High or Critical exactly. Lowercase or absent priority on creation fails. | B06 |
| BR-05 | Accept Open, In Progress or Resolved exactly. Only omission on create defaults to Open. Any listed transition is legal. | B06, B13–15 |
| BR-06 | Require existing department on create and validate resulting assignment on edit. Unknown valid ID fails with 400. A valid list filter with no match returns an empty page. | B07, B10 |
| BR-07 | Malformed path or reference IDs, including non-hex strings of length 24, yield 400. | B07–08 |
| BR-08 | Well-formed absent incident gives 404 for detail, edit and delete with otherwise valid requests. | B08, B19 |
| BR-09 | Entering Resolved sets resolvedAt to the write time. Initially Resolved sets it equal to createdAt with one creation event. | B13 |
| BR-10 | Leaving Resolved for either active status clears resolvedAt. Resolving again sets a new time. | B14 |
| BR-11 | Editing a resolved record without leaving Resolved preserves the original resolution time. | B15 |
| BR-12 | Priority and status changed together generate two field entries with the same write time. Record other changed fields likewise. | B12 |
| BR-13 | Equal normalised values add no entries. A current all-equal patch returns 200 without changing version or time. Empty patch fails. | B12, B16 |
| BR-14 | Counts use all stored incidents. Critical resolved contributes to resolved and total only. Empty collection returns numeric zeros. | B20–21 |
| BR-15 | Only explicit confirmation sends a versioned delete. Escape or Cancel makes no request. Failure preserves context. | F06, E5 |
| BR-16 | Literal case-insensitive search across title or description AND all selected filters. No matches returns 200 with zero results. | B10–11, E2 |
| BR-17 | Reject the entire request if any field fails, including mixed valid and invalid updates. | B16, B22 |
| BR-18 | Failed or unacknowledged database operations never report success. On uncertain outcomes re-read before retrying. | B23–24 |
| BR-19 | Reject operator objects, nested or repeated parameters and arbitrary sort keys. Regex punctuation must be literal. | B11, B22 |
| BR-20 | Only seven editable fields accepted. Reject attempts to set IDs, timestamps, history or version in the body. Stale writes return 409. | B16–18, B22 |
