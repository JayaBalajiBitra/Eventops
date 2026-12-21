# EventOps — Demonstration Narration Script

Target duration: ~3 minutes 25 seconds (205 seconds) · Candidate voiceover recommended (no cloned voice; if synthetic TTS is ever used, disclose explicitly).

## Scene 1 — Title and Problem Statement (0:00–0:15, 15s)
> "Hello, I'm Jaya Balaji Bitra, presenting EventOps — an Event Operations and Incident Management Platform built for the Frigga Cloud Software Developer Internship assessment. During large college festivals, incident reports split across phone calls and chat groups lose ownership and delay urgent fixes. EventOps centralises incident intake, department routing, and resolution in one place."

## Scene 2 — Operations Dashboard (0:15–0:40, 25s)
> "On the Operations Dashboard, organisers see five live metrics aggregated directly from MongoDB: Total, Open, In Progress, Resolved, and Critical unresolved incidents, alongside the five most recently created records. There are no hardcoded or placeholder totals."

## Scene 3 — Incident Creation (0:40–1:15, 35s)
> "Let's report a realistic operational incident. If I submit an incomplete form, client-side validation highlights the missing fields and moves focus to the first error without firing a request. Now I'll enter 'Audio system failure at main stage', assign it to Technical, set priority to High, location to 'Main Stage', and submit. Express validates the payload with Zod, stores it in MongoDB, and redirects to the detail view with an initial creation event."

## Scene 4 — Search and Filtering (1:15–1:40, 25s)
> "In the Incidents queue, coordinators can combine escaped literal search across title and description with exact filters for department, priority, and status, across bounded 20-item pages. Applying 'Audio' with Technical, High, and Open isolates our incident immediately, and Clear resets all filters cleanly."

## Scene 5 — Incident Lifecycle (1:40–2:20, 40s)
> "Opening the incident shows all metadata and the newest-first activity history. Let's edit the record, assign it to 'Stage Audio Crew', and move it to In Progress. Notice the client sends only changed fields along with the `X-Incident-Version` header to prevent stale overwrites. Next, I'll mark it Resolved — MongoDB atomically sets `resolvedAt`, increments the document version, and appends each change to the bounded 100-entry history."

## Scene 6 — Database Persistence (2:20–2:40, 20s)
> "Refreshing the browser reloads directly from MongoDB — the resolved status, assignment, timestamps, and full timeline remain intact, and returning to the Dashboard reflects the updated Resolved count."

## Scene 7 — Responsive Design (2:40–3:00, 20s)
> "EventOps is responsive across desktop at 1440 pixels, tablet at 768 pixels, and mobile at 375 pixels, with 44-pixel touch targets, stacked incident cards, and zero horizontal page overflow."

## Scene 8 — Engineering Architecture (3:00–3:25, 25s)
> "Under the hood, EventOps is a strict TypeScript MERN modular monolith: React and Vite talk over a loopback `/api` proxy to Express, Zod runtime validation, Mongoose, and MongoDB, with atomic versioned updates and strict host/origin/filesystem guards."

## Scene 9 — Testing and Quality (3:25–3:50, 25s)
> "Every workflow is verified against real MongoDB and Chrome: 39 unit tests, 32 real-MongoDB integration tests, and 11 Playwright E2E tests — 82 automated tests passing locally and in GitHub Actions with zero dependency vulnerabilities."

## Scene 10 — Conclusion (3:50–4:05, 15s)
> "EventOps delivers a complete, tested, and responsive incident lifecycle backed by real MongoDB persistence. The source code, documentation, and CI run are public on GitHub at `JayaBalajiBitra/Eventops`. Note that mandatory Code0 usage remains blocked on extension authentication and is honestly disclosed. Thank you."
