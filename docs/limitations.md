# Known limitations

Current status: Complete local MERN MVP implemented and verified through Stage 6 independent review (`v0.9.0` release candidate). **Mandatory Code0 authentication and genuine usage evidence remain unresolved**; therefore final assessment compliance (`v1.0.0`) is pending.

## Functional and security boundaries

- Local synthetic demonstration only — no authentication, accounts, RBAC, or multi-tenant isolation. Any trusted local process can access the loopback API.
- Bound strictly to `127.0.0.1` (`5173` UI, `3000` API; tests on `5174`/`3001`/`27018`). Do not publish the unauthenticated write API publicly, deploy to a public host, or store real personal data.
- No department administration, notifications, WebSockets, CSV export, theme switching, or advanced analytics (excluded P1 scope).
- Recent `activityHistory` retains the latest 100 entries embedded in each incident document; older entries age out, and permanent deletion removes history with the incident. No immutable audit archive.
- Offset pagination is bounded to `page <= 10000`, `limit <= 50` and may shift during concurrent inserts/deletes. Search uses escaped literal case-insensitive substring matching (no full-text index).
- External edits to the `departments` collection are unsupported; an externally orphaned `departmentId` renders as `"Department unavailable"` and must be reassigned on the next edit.
- No enterprise availability, backup, or production-readiness claims.

## Tooling and assessment gaps

- **Code0 (`frigga.code0` `2.3.6+54`)**: Sign-in remains blocked (root cause unconfirmed; support email sent to `hello@frigga.cloud`). 0/5 genuine Code0 development checkpoints completed. Neither Codex nor Antigravity substitutes for mandatory Code0 evidence.
- **Minor review items deferred**: `e2e/filesystem.spec.ts` recursive cleanup assumption (L5), HTTP integration tests for externally orphaned `departmentId` edits and `MongooseServerSelectionError` under `readyState === 1` (L6 partial), and mobile `375px` visual check during an active `409` conflict panel. See [release review](release-review.md).
- GitHub Actions workflow `.github/workflows/quality.yml` is committed and mirrors local checks; confirm its actual run status on GitHub after pushing.
- Clean-checkout manual persistence check (`M1`) verified locally via live dev API restart and `E4` browser reload; external fresh-clone CI verification is pending push.
