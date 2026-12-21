---
name: eventops-mongodb-integrity
description: Protect incident and department persistence integrity.
---

## Purpose

Protect incident and department persistence integrity.

## Activation conditions

Schema, updates, seed and database testing.

## Mandatory rules

Validate references; atomically update history and fields; enforce version checks and timestamp semantics. Seed additively.

## Verification requirements

Verify persistence and stale write conflicts using isolated eventops_test.

## Prohibited shortcuts

Never drop development data or silently overwrite it.

## Expected outputs

Schema/index decisions and persistence evidence.
