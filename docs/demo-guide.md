# EventOps 3-minute demonstration guide

Target duration: ~3 minutes · Live local stack (`http://127.0.0.1:5173`) backed by `mongod` on `127.0.0.1:27017` (`eventops_dev`). Use synthetic data only.

## Pre-demo check (before recording)

1. Confirm MongoDB (`127.0.0.1:27017`) is running, `npm run seed` has been executed, and `npm run dev` is serving UI (`5173`) + API (`3000`).
2. Open `http://127.0.0.1:5173` in Chrome at `1440×900`.

## Scene 1 — Problem statement and dashboard (~25s)

- **Navigation:** Start on **Dashboard** (`/`).
- **Show:** Five live database-backed metrics (`Total`, `Open`, `In Progress`, `Resolved`, `Critical unresolved`) and **Recent incidents**.
- **Voiceover:** "During college festivals, incident reports split across calls and chat lose ownership. EventOps centralises intake, routing, and resolution in one dark operations console backed directly by MongoDB — every metric here is aggregated live from persisted records."

## Scene 2 — Create a new incident (~30s)

- **Navigation:** Click **Report incident** → fill `Title` (`Stage 2 power flicker — synthetic demo`), `Description`, select `Department` (`Technical`), `Priority` (`Critical`), optional `Location` (`Main stage`) → click **Report incident**.
- **Show:** Redirect to `/incidents/:id` with `"Incident reported."` banner, `Open` status, version `0`, and `Incident created` in **Recent activity**.
- **Voiceover:** "Validation runs both in the browser and on Express via Zod before MongoDB writes. Creating a record generates an initial `Created` history entry and redirects straight to the detail view."

## Scene 3 — Search and filter incidents (~25s)

- **Navigation:** Click **Incidents** in the sidebar → type `flicker` in **Search title or description**, select `Technical` + `Critical` + `Open` → click **Apply** → then click **Clear**.
- **Show:** Bounded result count, combined literal search + exact filters, and clean reset.
- **Voiceover:** "Coordinators can combine escaped literal substring search across title and description with department, priority, and status filters across bounded 20-item pages."

## Scene 4 — Edit, assign, and resolve an incident (~30s)

- **Navigation:** Open the incident → click **Edit** → set `Assigned to` (`Audio-Power Crew`), change `Status` to `In Progress` → **Save changes** → click **Edit** again → change `Status` to `Resolved` → **Save changes**.
- **Show:** Optimistic concurrency (`X-Incident-Version` header), minimal `PATCH` diff, and `Resolved` timestamp populated automatically.
- **Voiceover:** "Edits send only changed fields with the current version header, protecting against stale overwrites. Moving to `Resolved` records `resolvedAt` atomically; reopening clears it."

## Scene 5 — Activity history and persistence (~25s)

- **Navigation:** Scroll to **Recent activity** on `/incidents/:id` → press browser **Refresh** (`Cmd+R` / `F5`) → click **Dashboard** in the sidebar.
- **Show:** Newest-first timeline (`Status: In Progress → Resolved`, `Assigned to`, `Incident created`), data intact after refresh, and Dashboard counts updated (`Resolved` incremented, `Critical unresolved` decremented).
- **Voiceover:** "Every field change appends a dated entry to the bounded 100-item history, and a hard browser refresh confirms real MongoDB persistence and updated dashboard totals."

## Scene 6 — Responsive interface (~20s)

- **Navigation:** Open Chrome DevTools device toolbar → toggle **Mobile (`375px`)** and **Tablet (`768px`)** on Dashboard and Incidents.
- **Show:** Wrapping top navigation, stacked metric grid, card-style incident rows, and zero horizontal overflow.
- **Voiceover:** "At 375 and 768 pixels, navigation, metrics, filters, and tables reflow cleanly with 44px touch targets and zero horizontal overflow."

## Scene 7 — Architecture and automated test results (~25s)

- **Navigation:** Briefly show repository `README.md` / GitHub Actions `Quality` run (or terminal summary).
- **Show:** MERN modular monolith diagram and verified test summary (**82/82 automated tests passing**: 26 server unit, 32 real-MongoDB integration, 13 React Testing Library, 11 Playwright Chrome E2E, 0 audit vulnerabilities).
- **Voiceover:** "Under the hood, React + TypeScript talks to Express + Zod + Mongoose + MongoDB on loopback with strict host/origin/filesystem guards, verified end-to-end by 82 automated tests locally and in GitHub Actions."
