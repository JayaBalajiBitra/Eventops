# MongoDB design

Planning specification · implementation **NOT STARTED** · persistence checks **NOT EXECUTED**.

## Relationships

Two collections. Department IDs are stable. Activity entries live inside their incident.

```mermaid
erDiagram
    DEPARTMENTS ||--o{ INCIDENTS : assigned
    INCIDENTS ||--|{ EMBEDDED_ACTIVITY : contains
    DEPARTMENTS {
        ObjectId _id PK
        string name UK
    }
    INCIDENTS {
        ObjectId _id PK
        ObjectId departmentId FK
        number __v
        array activityHistory
    }
    EMBEDDED_ACTIVITY {
        string action
        date timestamp
    }
```

The foreign key in the diagram is an application check. MongoDB does not enforce this relationship. No department modification or deletion routes exist. Do not change departments externally during use. An externally orphaned reference is an integrity defect. Show a missing-department label, preserve the incident and require a valid assignment on the next edit.

## Field contract

Use strict request schemas before Mongoose casting, then enforce corresponding model constraints. Trim text before counting UTF-16 code units. Only plain strings are accepted for text. Do not coerce arrays, objects, numbers or booleans. IDs on the wire are exactly 24 hexadecimal characters, canonicalised to lowercase and explicitly converted to ObjectId. All stored times are BSON dates supplied by the server, exposed as ISO 8601 UTC strings with milliseconds. A single write uses one clock reading. Do not let automatic timestamp middleware generate a second time.

| Both collections | Storage type | Presence and rule |
|---|---|---|
| _id | ObjectId | Required, generated once by the database driver |
| createdAt | Date | Required, immutable creation time |
| updatedAt | Date | Required, initially createdAt, advances on actual changes only |

| incidents | Storage type | Presence and rule |
|---|---|---|
| title | string | Required, 1–120 |
| description | string | Required, 1–2000 |
| departmentId | ObjectId | Required, must reference an existing department |
| priority | string | Required, Low / Medium / High / Critical |
| status | string | Required in storage, defaults to Open, also In Progress / Resolved |
| assignedTo | string or null | Optional input, 1–80 if populated, missing on create, blank or null stores null |
| location | string or null | Optional input, 1–120 if populated, same clearing rules |
| resolvedAt | Date or null | Present, null unless Resolved, see transition table |
| activityHistory | array | Required, initialise with creation, retain most recent 100 entries in insertion order |
| __v | integer | Mongoose version key, initially 0, increments once per effective update, exposed as version |

| departments | Storage type | Presence and rule |
|---|---|---|
| name | string | Required unique canonical name, 1–60 |
| description | string | Required, 1–300 |

Each embedded entry has no separate ID. Require action (Created or Updated) and timestamp (Date). Created omits field, previousValue and newValue. Updated requires field (one of the seven editable field names), previousValue and newValue (normalised strings subject to that field's bounds or null for optional labels, department IDs as canonical hex). Never record system-maintained fields. Retain the latest 100 **entries**, so the earliest retained edit may be partial and creation can age out. No identity attribution. Hard deletion removes the history. This is a recent activity view with no durable audit guarantee.

## Synthetic documents

Illustrative extended JSON only. No incident is automatically inserted.

```json
{
  "_id": {"$oid":"652000000000000000000001"},
  "name": "Operations",
  "description": "Coordinates site activity and incident routing.",
  "createdAt": {"$date":"2026-12-01T08:00:00.000Z"},
  "updatedAt": {"$date":"2026-12-01T08:00:00.000Z"}
}
```

```json
{
  "_id": {"$oid":"653000000000000000000001"},
  "title": "Gate sign missing",
  "description": "Replace the east entrance sign.",
  "departmentId": {"$oid":"652000000000000000000001"},
  "priority": "High",
  "status": "Open",
  "assignedTo": null,
  "location": "East gate",
  "activityHistory": [{"action":"Created","timestamp":{"$date":"2026-12-01T09:00:00.000Z"}}],
  "createdAt": {"$date":"2026-12-01T09:00:00.000Z"},
  "updatedAt": {"$date":"2026-12-01T09:00:00.000Z"},
  "resolvedAt": null,
  "__v": 0
}
```

## Write protocol

1. Reject unknown request keys, malformed IDs, invalid types and excessive lengths. Create requires title, description, departmentId and priority. Verify the department exists. Initialise status, version, timestamps and one Created entry. Insert once and wait for acknowledgement.
2. PATCH and DELETE require the version from the detail response in the [version header](api.md). Read the incident by ID. Return 404 if missing and 409 if the stored version differs, even for an otherwise identical edit.
3. For PATCH validate the resulting department and merged state. Compare normalised values in this order — title, description, departmentId, priority, status, assignedTo, location. If no difference remains, return the observed current detail without a write. An empty patch is invalid.
4. On a change compute resolution time and one Updated entry per changed field. Use a single conditional find-and-update matching both _id and __v. Set changed values and times, increment __v once and push all new entries together with a trailing slice of 100. Validate entries before writing, run model update validators and return the post-update document. Never upsert incidents. An append failure must leave the entire edit unapplied.
5. DELETE uses the same two-field condition in one find-and-delete. If either conditional operation misses, check existence by ID to distinguish a deleted record (404) from a stale revision (409). Never retry with a newer version silently. Only return success for an acknowledged operation. No full-document replacement or separate history write.

| Prior state | Result | resolvedAt |
|---|---|---|
| New | Resolved | createdAt, only a Created event |
| New | Open or In Progress | null |
| Open or In Progress | Resolved | Time of this update |
| Resolved | Resolved | Preserve previous value |
| Any saved state | Open or In Progress | null, including reopen |

## Queries, seed and verification

- Keep default ID indexes. Add unique department name for safe seeding and a compound descending (createdAt, _id) incident index for newest-first reads with stable ties. Use the ID index for conditional writes. At demo scale exact filters, escaped unanchored substring search and global aggregates may scan. Inspect actual query plans before adding more indexes.
- List uses a validated match, deterministic sort and one faceted read for count and page. Dashboard reads all incidents sorted newest first, with facets for metrics and five recent summaries. Neither transfers activity arrays to the list UI. Convert department filter IDs before aggregation. Counts and rows describe the same input stream within each request. Different reads or offset pages may change during concurrent writes.
- Explicit root command `npm run seed` targets eventops_dev. Wait for the unique index. For Operations, Technical, Security, Hospitality, Logistics and Finance, upsert by canonical name with insert-only values including a synthetic description and both times. Disable automatic updates of existing timestamps. Never delete, reset or overwrite. Report inserted and existing counts and fail visibly on errors. Rerun to fill missing rows after partial failure. Tests invoke the same seeding logic only through their isolated harness.
- Keep credentials local and ignored. Dev selects exactly `eventops_dev` on 127.0.0.1:27017. Tests require dedicated configuration, test mode, a separate disposable server on 127.0.0.1:27018 with its own data directory, and a resolved database name exactly `eventops_test` before any writes. Refuse fallback or ambiguity. Use a fresh dedicated test instance for exact counts, serial suites and tracked fixture IDs. Avoid bulk cleanup and database drops. See [test isolation](testing-strategy.md).
- Verify counts and samples via read-only inspection of the intended database. Compare IDs, references, version, history and UTC times with the API before and after a process restart. Verify seed reruns preserve IDs and timestamps. Exercise simultaneous updates and invalid writes against the test database only. Capture sanitised evidence with the revision.
