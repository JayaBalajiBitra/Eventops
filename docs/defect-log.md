# Defect log

| ID | Reproduction / evidence | Root cause | Correction | Verification | Status |
|---|---|---|---|---|---|
| D01 | Backend boundary test sent 61 emoji in a 120 UTF-16-unit title; initial unit result 25/26 | Library length semantics differed from agreed wire contract | Explicit trimmed string.length bound in server/src/validation.ts | Backend agent rerun: 26/26 unit scenarios pass | FIXED; full suite pending |

Only actual reproduced defects are recorded. Code0 did not investigate this defect; it is a pending opportunity for a genuine C04 investigation when authentication is available.
