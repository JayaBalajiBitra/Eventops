# Risk register

Probability and impact are qualitative planning judgments. User owns deadline/onboarding; engineering owns verification and scope.

| ID | Description | Probability | Impact | Severity | Mitigation | Contingency | Status |
|---|---|---|---|---|---|---|---|
| R01 | Code0 onboarding | High | High | High | Complete genuine onboarding and user-run checkpoints | Do not substitute Codex evidence | BLOCKED — sign-in reported complete; access/index verification pending |
| R02 | MongoDB connectivity | Medium | High | High | Actual ping to isolated local databases | Configure ignored Atlas URI directly if local unavailable | MITIGATED — local ping verified; restart checks pending |
| R03 | Deadline uncertainty | High | High | High | Confirm exact cutoff/timezone immediately | Preserve all P0 and report realistic extension need | OPEN |
| R04 | Codex usage limits | Medium | High | High | Risk-based routing and small handoffs | Manual work or supported lower-cost model, preserve quality | OPEN |
| R05 | Scope creep | Medium | High | High | Freeze P0 and gate P1 | Defer all optional features | OPEN |
| R06 | Dependency incompatibility | Medium | High | High | Check engines/peers then lock versions | Use supported stable versions | OPEN |
| R07 | Contract mismatch | Medium | High | High | Use one documented API contract | Integration test before UI integration | OPEN |
| R08 | Database integrity | Medium | High | High | Atomic history/version updates and transition tests | Block stage on integrity defects | OPEN |
| R09 | Insufficient testing evidence | Medium | High | High | Real MongoDB and browser lifecycle checks | Do not mark release ready | OPEN |
| R10 | Secret exposure | Low | Critical | Critical | Ignore local files and scan staged content/history | Stop publication; rotate if exposed | OPEN |
| R11 | Unverified Code0 claims | Medium | High | High | Leave fields PENDING until user interaction | Block release evidence gate | OPEN |
| R12 | Public repository accessibility | Low | High | High | Verify public accessibility and remote refs | Resolve access before submission | OPEN |

User supplied 11 p.m.; calendar date and timezone are not explicit. Provisional planning assumption: 21 December 2026 Asia/Kolkata.
