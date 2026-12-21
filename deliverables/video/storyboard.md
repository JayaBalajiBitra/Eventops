# EventOps — Video Storyboard

Resolution: 1920×1080 · Frame rate: 30 FPS · Visual style: `#10151E` dark charcoal canvas, `#1C2532` surface, `#F97316` orange accent, `#F1F5F9` text. No decorative transitions or background music.

| Scene | Time | Duration | Visual / Screen | Captions / Callouts |
|---|---|---|---|---|
| 1. Title & Problem | 0:00–0:15 | 15s | Title card (`#10151E`, orange accent): EventOps + candidate name + problem bullets | "EventOps — Centralising College-Event Incident Operations" |
| 2. Dashboard | 0:15–0:40 | 25s | Live `/` Dashboard at 1440px showing 5 metrics + Recent incidents | "Database-Backed Metrics (No Mock Totals)" |
| 3. Create Incident | 0:40–1:15 | 35s | `/incidents/new` validation check → fill "Audio system failure at main stage" (Technical, High, Main Stage) → submit → `/incidents/:id` | "Zod + Mongoose Validation -> Persisted Detail (v0)" |
| 4. Search & Filter | 1:15–1:40 | 25s | `/incidents` → type `Audio` + Technical + High + Open → Apply → Clear | "Literal Substring Search + Combined Exact Filters" |
| 5. Lifecycle | 1:40–2:20 | 40s | Edit → `Stage Audio Crew` + `In Progress` → Save → Edit → `Resolved` → Save → inspect timeline | "Versioned PATCH (`X-Incident-Version`) & Atomic History" |
| 6. Persistence | 2:20–2:40 | 20s | Hard browser refresh on `/incidents/:id` → return to Dashboard | "Real MongoDB Persistence Across Refresh" |
| 7. Responsive | 2:40–3:00 | 20s | Viewport switches: `1440px` → `768px` → `375px` | "Zero Horizontal Overflow at 1440 / 768 / 375 px" |
| 8. Architecture | 3:00–3:25 | 25s | Display `deliverables/diagrams/system-architecture.svg` | "React/TS -> Express/Zod -> Mongoose/MongoDB" |
| 9. Testing & CI | 3:25–3:50 | 25s | GitHub Actions `Quality` run (`50822787794`) + 82/82 test summary | "82/82 Automated Tests | 0 Vulnerabilities | CI Green" |
| 10. Conclusion | 3:50–4:05 | 15s | Closing card with repo URL, `v0.9.0`, honest Code0 disclosure | "github.com/JayaBalajiBitra/Eventops (v0.9.0 RC)" |
