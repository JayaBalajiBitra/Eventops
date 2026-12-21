# Code0 Authentication Diagnostic Summary

Date: 2026-12-21, 21:18 IST · Status: **BLOCKED — ROOT CAUSE UNCONFIRMED**.

## Environment & Extension Verification
- **OS / Hardware:** macOS `27.2.1` ARM64 (Apple Silicon)
- **Editor:** Visual Studio Code `1.151.1` (satisfies `frigga.code0` requirement `^1.90.0`)
- **Extension:** `frigga.code0` `2.3.6` (build `2.3.6+54`, latest Marketplace version)

## Official Documentation Findings
Per `frigga.cloud/docs/code0/install-and-connect` and `troubleshooting`:
1. CodeZero requires a Frigga account linked to an **organisation** with an active **CodeZero entitlement/seat** and an underlying coding agent/provider (OpenRouter, Claude Code, Codex, or Copilot).
2. Repeated `auth: signedOut` after browser sign-in requires: full browser sign-out/sign-in, verifying organisation membership/entitlement, restarting VS Code, inspecting `View -> Output -> CodeZero`, and contacting `hello@frigga.cloud`.

## Observed Evidence (Sanitised)
- Latest VS Code Output channel logs (`14:14–15:42 UTC` / `19:44–21:12 IST`, [codezero-sanitised-log.txt](evidence/codezero-sanitised-log.txt)) confirm repeated `auth: checking ...` followed immediately by `auth: signedOut`, `update: check failed — Not signed in to CodeZero.`, and `allowance: could not be read (Not signed in to CodeZero.)`.
- Prior diagnostic checks (`docs/code0-auth-recovery.md`) confirmed DNS/HTTPS reachability, a local loopback callback listener during sign-in wait, no proxy/TLS overrides, and unauthenticated `accounts` HTTP `403` (Cloudflare) — which does **not** prove server-side fault.
- **Root cause remains UNCONFIRMED** (could be account/organisation entitlement, browser callback completion, or upstream identity/Cloudflare rejection). No authentication or entitlement check was bypassed.
- Support request already sent to `hello@frigga.cloud` (no duplicate sent).
