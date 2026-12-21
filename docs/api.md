# REST contract

Planned local API · implementation **NOT STARTED** · checks **NOT EXECUTED**. Examples are synthetic specifications. The example collection has a single incident before PATCH. Use the same [field rules and write protocol](database-design.md) in client, server and tests.

## Common rules

- All paths below start at /api. Use JSON responses except 204. Do not parse the body of a 204. Success uses `{"data":...}` with sibling `meta` on lists. Errors use `{"error":{"code":"...","message":"..."}}`, with optional `fields` mapping known invalid field names to messages. Send Cache-Control no-store on API responses.
- Only listed path, query and body inputs are allowed. No body on GET or DELETE. No query outside GET /api/incidents. Body-bearing writes require a JSON object and application/json. Limit decoded body to 32 KiB. Reject malformed input, nested operators, arrays, duplicate query keys and unknown fields. Use the [loopback and origin policy](architecture.md) on every route.
- Wire IDs are 24 hex digits. Validate before conversion. Dates use UTC ISO 8601 with milliseconds. Read-only version starts at zero. PATCH and DELETE require exactly one `X-Incident-Version` header with the last read canonical non-negative decimal safe integer. Missing or invalid gives 400. Stale gives 409. Read fresh detail and explicitly reconcile before resubmission. This is a concurrency check with no access-control function.
- Editable fields are title (required, 1–120), description (required, 1–2000), departmentId (required, existing), priority (required, Low / Medium / High / Critical), status (Open default / In Progress / Resolved), assignedTo (nullable, max 80), location (nullable, max 120). Trim free text, count UTF-16 units, map blank optional text to null. Enums are exact. Null is allowed only for the two optional labels. Missing labels on creation become null.
- Summary contains id, title, departmentId, priority, status, createdAt, updatedAt. Detail additionally contains description, assignedTo, location, resolvedAt, activityHistory and version. Resolve department names via the department collection. Hide database internals from all responses.

### Error dictionary

These shared failures apply to **every** endpoint, including health where relevant. Never expose exception messages, stack traces, raw rejected values or configuration.

| HTTP | code | Response meaning |
|---|---|---|
| 400 | INVALID_REQUEST | Invalid JSON, parameter, ID, header or field, missing reference, empty patch |
| 403 | FORBIDDEN_ORIGIN | Host or browser origin rejected |
| 404 | NOT_FOUND | Absent resource or unknown route |
| 409 | VERSION_CONFLICT | Record changed since last read |
| 413 | PAYLOAD_TOO_LARGE | Request exceeded the limit |
| 415 | UNSUPPORTED_MEDIA_TYPE | Body format unsupported |
| 500 | INTERNAL_ERROR | Unexpected failure |
| 503 | DATABASE_UNAVAILABLE | Database unavailable or operation timed out |

Example 400 and 409 bodies

```json
{"error":{"code":"INVALID_REQUEST","message":"Check the highlighted fields.","fields":{"title":"Enter a title."}}}
```

```json
{"error":{"code":"VERSION_CONFLICT","message":"This incident changed. Reload it before saving or deleting."}}
```

## GET /api/health

Check application and database readiness using a bounded live database ping with a two-second total deadline, including server selection. No inputs. HTTP 200 only when ready. Report 503 on disconnect, timeout or failed ping. The HTTP response itself establishes that the process is reachable. Do not include host, URI, version or diagnostics.

```http
GET /api/health
```

```json
{"data":{"ready":true,"database":"ready"}}
```

```json
{"error":{"code":"DATABASE_UNAVAILABLE","message":"Database unavailable. Try again shortly."}}
```

## GET /api/departments

Load the read-only selector and overview. No inputs. HTTP 200 returns every department in ascending name order, including when the array is empty. No implicit seeding. Example after explicit seeding

```http
GET /api/departments
```

```json
{"data":[
  {"id":"652000000000000000000006","name":"Finance","description":"Handles event spending queries."},
  {"id":"652000000000000000000004","name":"Hospitality","description":"Coordinates guest support."},
  {"id":"652000000000000000000005","name":"Logistics","description":"Coordinates supplies and transport."},
  {"id":"652000000000000000000001","name":"Operations","description":"Coordinates site activity and incident routing."},
  {"id":"652000000000000000000003","name":"Security","description":"Coordinates access and crowd management."},
  {"id":"652000000000000000000002","name":"Technical","description":"Handles equipment and technical faults."}
]}
```

## POST /api/incidents

Create one incident from the editable fields only. No path or query parameters. Require all four mandatory fields. Missing or unknown department, blank required text or invalid enum returns 400. Insert only after validation. Initially Resolved sets resolvedAt equal to createdAt, with one Created entry. HTTP 201 returns detail and Location pointing to its detail API path.

```http
POST /api/incidents
Content-Type: application/json

{"title":"Gate sign missing","description":"Replace the east entrance sign.","departmentId":"652000000000000000000001","priority":"High","location":"East gate"}
```

```json
{"data":{
  "id":"653000000000000000000001","title":"Gate sign missing","description":"Replace the east entrance sign.",
  "departmentId":"652000000000000000000001","priority":"High","status":"Open","assignedTo":null,"location":"East gate",
  "createdAt":"2026-12-01T09:00:00.000Z","updatedAt":"2026-12-01T09:00:00.000Z","resolvedAt":null,"version":0,
  "activityHistory":[{"action":"Created","timestamp":"2026-12-01T09:00:00.000Z"}]
}}
```

## GET /api/incidents

List summaries. No path parameter or body. Optional scalar query parameters only.

| Query | Validation and semantics |
|---|---|
| q | Trimmed, up to 100 units. Blank ignored. Literal case-insensitive substring in title OR description. Escape all regex metacharacters, use a fixed flag and never accept a regex object. |
| departmentId | Valid ID, exact match. Unknown well-formed ID yields zero results. |
| priority, status | Exact enum matches. Encode spaces, e.g. In%20Progress. |
| page | Canonical positive decimal 1–10000, default 1 |
| limit | Canonical positive decimal 1–50, default 20 |

AND the search result with each supplied filter before count and pagination. Sort by createdAt descending then _id descending. Skip (page − 1) × limit. HTTP 200 returns matching total and totalPages rounded up, zero if empty. An allowed page beyond the results returns an empty array with accurate metadata. Invalid values give 400. This local demo supports navigation through page 10000 only. Narrow filters if that ceiling is reached.

```http
GET /api/incidents?q=gate&departmentId=652000000000000000000001&priority=High&status=Open&page=1&limit=20
```

```json
{"data":[{"id":"653000000000000000000001","title":"Gate sign missing","departmentId":"652000000000000000000001","priority":"High","status":"Open","createdAt":"2026-12-01T09:00:00.000Z","updatedAt":"2026-12-01T09:00:00.000Z"}],"meta":{"page":1,"limit":20,"total":1,"totalPages":1}}
```

## GET /api/incidents/:id

Load detail for view, edit or deletion. Only the incident ID path parameter. HTTP 400 for malformed ID, 404 for valid absent ID. HTTP 200 returns one detail with up to 100 activity entries in insertion order.

```http
GET /api/incidents/653000000000000000000001
```

```json
{"data":{
  "id":"653000000000000000000001","title":"Gate sign missing","description":"Replace the east entrance sign.",
  "departmentId":"652000000000000000000001","priority":"High","status":"Open","assignedTo":null,"location":"East gate",
  "createdAt":"2026-12-01T09:00:00.000Z","updatedAt":"2026-12-01T09:00:00.000Z","resolvedAt":null,"version":0,
  "activityHistory":[{"action":"Created","timestamp":"2026-12-01T09:00:00.000Z"}]
}}
```

## GET /api/dashboard

Return five global counts and up to five recent summaries with the same sort as the list. No inputs. Use one database aggregate. Total includes every incident. Open, inProgress and resolved count exact status matches and sum to total. criticalUnresolved counts priority Critical AND status other than Resolved. It overlaps the active counts. HTTP 200 includes numeric zeros and an empty recent array on an empty database. Failure returns an error, never placeholder statistics.

```http
GET /api/dashboard
```

```json
{"data":{"total":1,"open":1,"inProgress":0,"resolved":0,"criticalUnresolved":0,"recent":[{"id":"653000000000000000000001","title":"Gate sign missing","departmentId":"652000000000000000000001","priority":"High","status":"Open","createdAt":"2026-12-01T09:00:00.000Z","updatedAt":"2026-12-01T09:00:00.000Z"}]}}
```

## PATCH /api/incidents/:id

Incident ID path parameter, version header, no query. Accept a nonempty subset of editable fields, validate all before writing. Omitted values persist. Invalid input gives 400, absent record 404, stale revision 409. HTTP 200 returns detail. An all-equal patch leaves the current revision, timestamps and history untouched. Apply changed values, timing, version and history atomically. Leaving Resolved clears resolvedAt, editing while still Resolved preserves it.

```http
PATCH /api/incidents/653000000000000000000001
Content-Type: application/json
X-Incident-Version: 0

{"status":"Resolved"}
```

```json
{"data":{
  "id":"653000000000000000000001","title":"Gate sign missing","description":"Replace the east entrance sign.",
  "departmentId":"652000000000000000000001","priority":"High","status":"Resolved","assignedTo":null,"location":"East gate",
  "createdAt":"2026-12-01T09:00:00.000Z","updatedAt":"2026-12-01T09:15:00.000Z","resolvedAt":"2026-12-01T09:15:00.000Z","version":1,
  "activityHistory":[
    {"action":"Created","timestamp":"2026-12-01T09:00:00.000Z"},
    {"action":"Updated","field":"status","previousValue":"Open","newValue":"Resolved","timestamp":"2026-12-01T09:15:00.000Z"}
  ]
}}
```

## DELETE /api/incidents/:id

After UI confirmation, send only the incident ID and version header. No query or body. HTTP 400 for invalid ID or version, 404 for absent record including repeat deletion, 409 for stale revision. Conditional hard deletion also removes embedded history. Success response ends after the headers.

```http
DELETE /api/incidents/653000000000000000000001
X-Incident-Version: 1
```

```http
HTTP/1.1 204 No Content
```
