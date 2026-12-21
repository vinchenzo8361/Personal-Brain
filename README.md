# Personal Knowledge Brain

A local-first, interactive personal external brain where knowledge connects, grows, and evolves.

## Status

**Current phase:** Part 0 — Project Setup and Foundation

## Planned Tech Stack

- **UI:** React + Vite (JavaScript) + plain CSS with design tokens
- **Network Visualization:** HTML5 Canvas 2D + `d3-force` (added in Part A)
- **Local Storage:** IndexedDB via `Dexie.js` (added in Part B)
- **Document Editor:** Tiptap (added in Part D)
- **Exports:** JSON, Markdown, HTML, and ZIP via `jszip` (added in Part H)

## Project Structure

- `src/styles/` — Design tokens, global dark theme, and layout CSS
- `src/data/` — Static node types, relationship types, and starter sample brain
- `src/db/` — IndexedDB database, repositories, and save manager (Part B)
- `src/models/` — Data factory and validation helpers (Part A/B)
- `src/features/network/` — Brain canvas, renderer, layout engine, pan/zoom (Part A)
- `src/features/knowledge/` — Add Knowledge, editing, sources, placement (Part C)
- `src/features/documents/` — Live combined and standalone documents (Part D)
- `src/features/connections/` — Relationships and local suggestions (Part E)
- `src/features/discovery/` — Search, Library, Explore, Pathways, Dashboard (Part F)
- `src/features/reviews/` — Mon/Fri reminders and external review prompts (Part G)
- `src/features/backup/` — JSON, Markdown, HTML, and ZIP backup tools (Part H)
- `src/components/` — Shared reusable interface components
- `src/hooks/` — Shared React hooks
- `src/utils/` — Small pure helper functions

## Running Locally

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` (port is kept fixed so your local IndexedDB brain always loads from the same address).

## Development Phases

- [x] Part 0 — Project Setup and Foundation
- [ ] Part A — Visual Foundation and Main Brain
- [ ] Part B — Database and Persistent Storage
- [ ] Part C — Knowledge Creation and Editing
- [ ] Part D — Documents and Node Merging
- [ ] Part E — Connection System
- [ ] Part F — Search, Navigation, and Discovery
- [ ] Part G — External Reviews and Reminders
- [ ] Part H — Backups and Exports
- [ ] Part I — Final Polish and Performance
