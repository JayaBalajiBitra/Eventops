# EventOps interface specification

Planning wireframes only · implementation **NOT STARTED** · visual and accessibility checks **NOT EXECUTED**.

## Design direction and tokens

A compact operations console for scanning active incidents, finding ownership and taking the next action. Use aligned labels, tabular numbers, restrained borders and one primary action per view. No decorative charts, gradients, motion, inactive controls or excessive cards. Keep icons sparse and pair unfamiliar symbols with text.

| Token family | Proposed values and use |
|---|---|
| Canvas and text | Background #10151E, elevated surface #1C2532, text #F1F5F9, secondary #B8C5D6 |
| Actions | Primary #F97316 with #10151E text, hover #FB923C, destructive #FDA4AF with #10151E text. Secondary actions use bordered surfaces. |
| State | Open #93C5FD, In Progress #FCD34D, Resolved #86EFAC. Low #CBD5E1, Medium #93C5FD, High #FCD34D, Critical #FDA4AF. Always show the full text on a dark surface. |
| Type | Native system sans stack. Labels 14/20 px at 500, body 16/24 at 400, section titles 18/26 at 600, page titles 24/32 at 600, metrics 28/34 at 700 with tabular figures. |
| Geometry | 4, 8, 12, 16, 24, 32 px spacing. Thin #394759 separators, 1 px #7789A1 control borders. 4 px badge and 6 px control/panel radii. No panel shadow. Dialog only 0 12px 32px rgba(0,0,0,.4). |
| Focus | 3 px solid #7DD3FC with 3 px dark offset. Never clip focus or hide it behind navigation. |
| Layout | Mobile below 768 px, tablet 768–1023 px, desktop from 1024 px. Max content width 1280 px. Minimum control height 44 px. |

## Navigation and page hierarchy

Three primary links — Dashboard, Incidents and Departments. Indicate current page visually and with aria-current. A keyboard skip link leads to main. Route changes update document title and focus the page heading. The list URL preserves submitted q, departmentId, priority, status and page. Return to the prior queue when available, otherwise use the first page.

### Dashboard — /

```text
EventOps        Dashboard                               [Report incident]
Dashboard       Total   Open   In progress   Resolved   Critical unresolved
Incidents       {n}     {n}    {n}           {n}        {n}
Departments
                Recent incidents                              [View all]
                Title       Department     Priority    Status    Created
                {link}      {name}         {text}      {text}    {time}
```

Fetch [dashboard data](api.md) on entry. Total covers all incidents. Open, In Progress and Resolved are exact status counts. Critical unresolved covers Critical incidents whose status is Open or In Progress. Recent means at most five most recently **created** incidents, newest first. Use actual returned counts, including zeros. A failed directory request leaves metrics visible with a retry for missing department labels. Defer optional department statistics and extra analytics.

### Incidents — /incidents

```text
Incidents                                                [Report incident]
[Search title or description] [Department] [Priority] [Status] [Apply] [Clear]
Title              Department     Priority       Status       Created  Actions
{detail link}      {name}         {text}         {text}       {time}   [Edit]
{total} results                               [Previous] {page}/{pages} [Next]
```

Submit search and filters together with Apply or Enter. Clear resets every filter. Either action resets page to 1. Preserve filters during paging, disable unavailable directions, hide pagination for zero results and announce the count. Use 20 rows per page. At the API page ceiling offer a narrower search. After deletion, if a previously populated page no longer exists, load the last valid page. Distinguish empty collection from zero matches. Titles open detail, with contextual accessible names for edit links.

### Detail — /incidents/:id

```text
[Back to incidents]                                      [Edit] [Delete]
{Title}                  {Priority} {Status}
{Description}                               Department     {name}
                                            Assigned to    {team or Unassigned}
                                            Location       {place or Not specified}
Created {time}        Updated {time}        Resolved       {time or Not resolved}
Recent activity · up to 100 entries
{time}  {field}    {previous} → {new}
{time}  Incident created
```

Use a definition list for metadata and an ordered timeline showing newest entries first. Map field keys and department IDs to human labels. Render text safely and wrap long content. Format timestamps in the viewer's locale with a visible time zone and machine-readable UTC datetime. Never infer a resolution time. Use a named native modal for confirmation stating the incident title and irreversible history loss. Focus Cancel first, contain Tab navigation, support Escape before submission and return focus to the trigger on dismissal. Require an explicit Delete incident action, disable repeat submission, report failures in the dialog and navigate back only after 204.

### Departments — /departments

```text
Departments
Name                         Responsibilities
{department}                 {description}
```

Read-only directory from the department endpoint. Render names as headings on narrow screens. No administration or placeholder count columns.

### Report and edit — /incidents/new and /incidents/:id/edit

```text
{Report incident or Edit incident}
Title *         [                                      ]
Description *   [                                      ]
Department *    [Choose department]  Priority * [Choose priority]
Status          [Open]               Assigned to [optional team]
Location        [                                      ]
[Cancel]                               [Report incident or Save changes]
```

Reuse one form. Label required markers with a text key. Use [contract lengths and values](api.md), default status to Open on create, and load existing detail and version before editing. On create, require explicit department and priority choices. On edit, prepopulate both from the existing detail. Allow an initially Resolved report. On edit send changed fields only, with the loaded version. Disable save when unchanged. Disable submission during load, submission or missing directory. Keep user values through errors. Announce successful saves only after 201 or 200, then show detail.

## Journeys and state handling

Primary journey — load dashboard → report → set department and priority → confirm detail → find via search and filters → edit to In Progress → resolve → inspect history and resolved time → return to dashboard and confirm counts.

| State | Behaviour and recovery |
|---|---|
| Initial read or new query | Mark the affected region busy, use visible loading text and withhold placeholder totals. Ignore stale responses. |
| No incidents / no matches | Offer Report incident for the first, Clear filters for the second. No departments means show seed guidance and retry. |
| Invalid input | Inline messages linked by aria-describedby, aria-invalid, error summary and focus first invalid control. Preserve all entered values. |
| Network or database failure | Name the failed action, preserve context and offer Retry for reads. For uncertain writes inspect the saved record or search before resubmitting. No automatic mutation retry. |
| Missing or changed record | For 404 offer Back to incidents. For 409 keep the draft visible, offer to review current detail and require explicit reconciliation before saving or confirming deletion again. |
| Delete cancelled, failed or successful | Cancel leaves focus and record intact. Failure keeps dialog feedback available. Success announces removal and refreshes the list. Refresh dashboard on return. |
| Successful retry | Clear obsolete errors, restore controls and announce the real result once. |

## Responsive behaviour, components and checks

- **1440 px** — 216 px sidebar, 32 px gutters, five aligned metrics, full table, two-column details. Form max-width 760 px.
- **768 px** — horizontal top navigation, 24 px gutters, three-column metric grid, wrapped two-column controls, stacked incident rows when table columns would clip.
- **375 px** — compact brand and wrapping text navigation, 16 px gutters, two metric columns with Critical unresolved spanning both, single-column controls, labelled stacked rows with title and edit links, stacked detail and scrollable dialog within the viewport.
- Share a shell with navigation and header, action and input styles, labelled fields, text badges, metric display, responsive incident rows, the incident form, feedback regions and delete confirmation. Reuse ordinary semantic HTML where styles alone suffice. One confirmation dialog needs no general modal framework. A live status region doubles as success notification. Use role alert for actionable errors.
- Verify keyboard order, real links and buttons, labels, table headers, screen reader names, announcement timing, focus restoration, long labels, wrapping, 200% zoom and no horizontal page overflow. Measure contrast for every state, aiming for at least 4.5:1 for normal text and 3:1 for large text and control boundaries. Check all three viewports with real data and failure states.
