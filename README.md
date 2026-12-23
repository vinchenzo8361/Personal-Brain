# Personal Knowledge Brain

A local-first, interactive personal external brain where knowledge connects, grows, and evolves.

## Status

**Current phase:** Part B (Refined) — Database, *The Machine* Network Visuals & Compact Topic View

## Tech Stack

- **UI:** React + Vite (JavaScript) + plain CSS with design tokens
- **Icons:** `lucide-react`
- **Network Visualization:** HTML5 Canvas 2D + `d3-force` (local settle-and-stop positioning, *Person of Interest* "The Machine"-inspired information network)
- **Local Storage:** IndexedDB via `Dexie.js` (auto-save + manual Save + retry + safe v1→v2 sample migration)
- **Document Editor:** Tiptap (Part D)
- **Exports:** JSON, Markdown, HTML, and ZIP via `jszip` (Part H)

## Project Structure

- `src/styles/` — Design tokens, global dark theme, and responsive layout CSS
- `src/data/` — Semantic node types, 10 relationship types, and ~287-node interconnected sample brain
- `src/db/` — IndexedDB database (`Dexie.js`), repositories, safe seeding/migration, and save manager
- `src/models/` — Data factory helpers (`brainCellId`, nodes, connections, document links)
- `src/features/network/` — Brain canvas, Machine-inspired network renderer, hit-testing, and local layout engine
- `src/features/knowledge/` — Wider node side panel with inline editing + compact-header full-screen `TopicWorkspaceView`
- `src/features/documents/` — Live combined and standalone documents (Part D)
- `src/features/connections/` — Relationships and local suggestions (Part E)
- `src/features/discovery/` — Search, Library, Explore, Pathways, Dashboard (Part F)
- `src/features/reviews/` — Mon/Fri reminders and external review prompts (Part G)
- `src/features/backup/` — JSON, Markdown, HTML, and ZIP backup tools (Part H)
- `src/components/` — Shared UI (`TopNav`, `SaveStatus`, `ErrorBoundary`, workspace panels)
- `src/hooks/` — Shared React hooks (`useBrainDatabase`)
- `src/utils/` — Small pure helper functions

## Running Locally

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` (port is kept fixed so your local IndexedDB brain always loads from the same address).

## Development Phases

- [x] Part 0 — Project Setup and Foundation
- [x] Part A — Visual Foundation and Main Brain
- [x] Part B — Database and Persistent Storage (+ neuron redesign, ~287-node brain & full-screen topic view)
- [ ] Part C — Knowledge Creation and Editing
- [ ] Part D — Documents and Node Merging
- [ ] Part E — Connection System
- [ ] Part F — Search, Navigation, and Discovery
- [ ] Part G — External Reviews and Reminders
- [ ] Part H — Backups and Exports
- [ ] Part I — Final Polish and Performance
