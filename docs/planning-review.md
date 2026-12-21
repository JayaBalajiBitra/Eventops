# Independent planning review

21 December 2026 · Separate reviewer · Stages 0–2 only

**Development readiness — BLOCKED.** The user reported signing in. The last recorded VS Code view still showed a Code0 sign-in prompt. Authenticated access and EventOps indexing await verification. Stage 3 also requires the user's explicit build instruction. No application test, build, persistence check, release or Code0 development activity is claimed here.

**Planning verdict — APPROVE WITH DOCUMENTED LIMITATIONS.** The revised P0 design and verification plan are consistent. This verdict covers planning only. The unresolved environment and timing risks are recorded below.

## Review method

Compared the supplied assessment criteria and engineering instructions with the [requirements](requirements.md), all eight project skills, workspace settings and design documents. Checked the local planning files and the team's recorded [environment](environment-report.md) and [tooling](tooling-results.md) evidence. The original assessment authority, extension account, remote revision and future application behaviour were not independently verified in this review.

## Findings and dispositions

| ID | Severity | Finding and consequence | Correction | Disposition |
|---|---|---|---|---|
| PR-01 | Critical | Code0 is installed and activated. Reported sign-in has yet to be confirmed in the extension. | Confirm authenticated repository access and indexing, then verify a source-based investigation when source exists. Keep actual activity fields pending until each genuine interaction. | **Open blocker** for Stage 0. No substitute evidence accepted. |
| PR-02 | High | The original environment template put both databases on the development listener, contrary to the disposable test design. A mistaken configuration could affect development data. | Leave URI values blank. Use development port 27017 and a separate disposable test listener on 27018. Refuse unsafe targets before connecting or writing. | Template corrected. Negative configuration checks and actual test isolation remain mandatory during implementation. |
| PR-03 | High | The original tooling notes contained a workstation home path and literal database target. The linked source repository is public. | Use workspace-relative commands and ignored environment variables. Inspect staged content, history, logs and screenshots before publication. | Local identifiers removed from the planning examples. Publication checks remain separate. |
| PR-04 | High | The 185-minute baseline leaves no buffer for user checkpoints, integration failures, review fixes or the other two assessments. | Reserve contingency, confirm the date and timezone of the reported 11 pm cutoff, defer extras and retain every P0 and mandatory check. | Estimate revised. Deadline risk remains open. |
| PR-05 | Medium | Loopback and origin checks alone left the browser's filesystem boundary unspecified. The workspace includes ignored database and tool files. | Limit Vite to client assets and necessary dependencies. Test denials with harmless sentinel files. | Corrected in architecture and B25. Actual browser access test due in Stage 4. |
| PR-06 | Medium | The form instruction against preselection could erase the current assignment during editing. | Require explicit choices on creation and load existing department and priority on edit. | Corrected in the UI specification. Verify the payload with F05. |
| PR-07 | Medium | The first environment assessment still reflected missing local runtimes and unavailable browser tooling. A browser extension alone does not prove automation. | Separate installation, command execution and end-to-end verification. Reconcile the environment report with actual checks. | Reports now distinguish Node smoke, database ping and Playwright browser assertions from future application checks. |
| PR-08 | Low | F09 lacked a traceability reference. Dependency ranges containing pipes also broke the metadata table. | Link the timeline test to FR-09, escape table cells and include routing and test runtime candidates. | Corrected. Expanded requirement references match all 52 planned checks and checkpoints with none orphaned. |

## Coverage and design challenge

| Area | Evidence and decision |
|---|---|
| Assessment, relevance and scope | A coordinator can report, route, find, resolve and verify an incident. The matrix covers all 18 P0 capabilities through 13 functional, seven quality and seven assessment requirements. All 27 rows are NOT STARTED. The 20 business rules include edge cases. Exclude P1, department editing, live updates and the separate assessments. |
| Stack and simplicity | [Architecture](architecture.md) keeps React, Express, Node and MongoDB in a modular monolith. Strict TypeScript, Zod, native Fetch and the separate app factory have clear roles. Route history and deep links justify routing support. Retain one lockfile and no extra state framework. [Dependency metadata](dependency-preflight.md) is preliminary until installation, builds and tests. |
| Storage and concurrent edits | [Database design](database-design.md) uses two collections, additive seeding and stable department references. Version and ID must match in the same atomic operation as an edit or delete. A successful edit appends changes and advances one version. A stale write yields 409, a disappeared record 404. No-op edits preserve version and timestamps. B12–19 must exercise races, resolution, retention and failed writes. External department changes remain unsupported. |
| API and browser | [API](api.md) defines eight operations. Parsed ten JSON response examples, two request bodies and two synthetic database records. Checked creation against detail, summary against recent rows, department linkage, dashboard totals, PATCH version and resolution event time. The client needs a fresh detail version for editing and deletion. Empty 204 has no JSON to read. Uncertain writes require inspection before retry. |
| UI and accessibility | [UI](ui-design.md) defines the five page groups, failure recovery, visible text badges, keyboard flow and 375, 768 and 1440 px layouts. Calculated contrast from the proposed tokens. Dark text on orange is 6.53:1, secondary text on the surface 8.82:1 and control borders on the surface 4.32:1. The 1.63:1 separator is decorative only. Rendered focus, contrast, zoom and announcements still need verification. |
| Security and testing | Keep loopback, exact host and origin checks, limited request size, strict fields, escaped literal search and safe errors. No authentication means any trusted local process can write. Use synthetic records only. [Test plan](testing-strategy.md) separates component fixtures from real API and browser runs. Read persisted state independently after failures, races and restart. All application checks are NOT EXECUTED. |
| Evidence and understanding | [Code0 log](code0-usage.md) has five checkpoints and 55 pending fields. Record 3–5 authentic activities with source references, user verification, outcomes and sanitised evidence. The user should be able to trace one report through React, validation and MongoDB, explain a stale edit and demonstrate how reopening affects resolution time and dashboard counts. |
| Documentation and release | The [README](../README.md) accurately identifies the planning stage. Installation from a clean checkout, actual test results, real screenshots, known limitations and genuine Code0 experience must be completed for release. Verify public access and exact intended revision independently. A public source repository does not authorise public service hosting or automatic submission. |

## Timing and next decisions

The user supplied an 11 pm cutoff. Assuming 21 December 2026 in Asia/Kolkata, about 230 minutes remained at 19:10 IST. The [roadmap](implementation-plan.md) allocates 145 minutes to Stages 3–7 plus 45–90 minutes of contingency. Even with an immediate start, that leaves 40 minutes at best or overruns by five minutes, before any additional delay or separate assessment. Completion of all three within that window is unproven.

1. Confirm the cutoff date and timezone. Verify Code0 access and indexing in VS Code before changing the [environment gate](environment-report.md).
2. Wait for `APPROVED — START EVENTOPS BUILD` after mandatory readiness. Provision the test listener during Stage 3 before any integration work. Perform C01–C05 at the documented stages, recording only genuine activities.
3. Recalculate the schedule at each gate. Defer optional integrations and visual polish. If the remaining time cannot cover P0 and mandatory verification, raise the trade-off with the user. Do not silently reduce scope or report an incomplete release as verified.
