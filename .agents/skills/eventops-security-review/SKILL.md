---
name: eventops-security-review
description: Review EventOps local-demo security boundaries.
---

## Purpose

Review EventOps local-demo security boundaries.

## Activation conditions

Security review or request/database boundary changes.

## Mandatory rules

Protect secrets; allowlist inputs; bind loopback; restrict origins; cap request bodies; use safe errors.

## Verification requirements

Inspect tracked files, dependencies, query construction and test database guards.

## Prohibited shortcuts

No weakened controls, exposed unauthenticated API or production-readiness claims.

## Expected outputs

Severity-ranked findings and verified dispositions.
