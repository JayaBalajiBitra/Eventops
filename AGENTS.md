# EventOps engineering rules

- MERN only: React/TypeScript strict, Express/Node, MongoDB/Mongoose, runtime Zod validation.
- P0 scope is frozen in docs/requirements.md; P1 needs explicit approval.
- Build approved on 21 December 2026 with documented Code0 limitation. Code0 remains blocked; final assessment compliance requires genuine usage.
- Follow docs/api.md; persist real data. No hardcoded success or fabricated evidence.
- Keep architecture modular and simple; add services/dependencies only with a concrete need.
- Bind unauthenticated API to loopback. Never publish its write endpoints.
- Protect secrets; never track real environment files, database files or private correspondence.
- Tests use isolated eventops_test only; never destructively reset development data.
- Preserve user work and unrelated repositories; no destructive Git operations or force pushes.
- Genuine Code0 checkpoints belong to the user; leave actual evidence pending until performed.
- Run meaningful checks at stage exits; record failures honestly. Independent review before release.
- Conventional Commits at coherent milestones; verify remote state before claiming pushed.
- Public visibility changes require user approval after security review.
- Consult .agents/skills when relevant and keep docs/process-report.md current.
- Route LOW work to a lightweight model/low effort, MEDIUM to standard/medium,
  HIGH design/debugging to strongest/high, CRITICAL security/review to strongest/xhigh.
  Verify actual model assignment; do not imply this session switched models.
