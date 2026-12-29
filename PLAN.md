# Wire-it plan

## What this is

A documentation tool for real household NM (Romex) runs: which cable leaves a breaker, which labeled box it lands in, what device is in that box, and where it continues. It is not a circuit simulator and not an NEC checker.

The domain is a graph: locations are nodes, cables are typed edges. The engine is [xyflow](https://reactflow.dev/) so those runs stay real data (needed later for box internals). The feel should stay close to tldraw: information lives on the board — type plus your label on the cable, notes you drop wherever — not only in a side panel.

```mermaid
flowchart LR
  subgraph floor [Floor plan]
    Panel["Main panel"]
    BoxA["Kitchen island"]
    BoxB["Hall 3-way"]
    Fixture["Porch light"]
    Note["Free note"]
    Panel -->|"12/2 from brk 29"| BoxA
    BoxA -->|"12/2"| BoxB
    BoxB -->|"12/3 travelers"| Fixture
  end
```

See [MILESTONES.md](./MILESTONES.md) for the numbered roadmap. See [MILESTONE-1-TWEAKS.md](./MILESTONE-1-TWEAKS.md) for the first round of editor changes after milestone 1. See [README.md](./README.md) to run the app and to host it.

## Stack

- Vite + React + TypeScript
- @xyflow/react for the canvas
- Zustand for diagram state
- Tailwind CSS
- Clerk for invite-only email/password login (OAuth later)
- Cloudflare Worker serves the SPA and `/api`
- Cloudflare D1 stores each user's drawings
- `localStorage` is a cache and the local-dev fallback
- JSON export/import; vector SVG and high-res PNG export (light or dark); box job-card PNG export
- Vitest for domain helpers

Hosted at `wire.therobhenry.com`.

## Storage

A drawing is a versioned `Project` JSON object (locations, cables, notes). Export → JSON downloads that file. Import parses it and **adds a new drawing** (new id), so it does not overwrite the one you have open. PNG export is a picture, not a restore path.

**In the browser (milestone 1, and local-dev without Clerk):**

- `wire-it:library` — list of drawings plus the active id
- `wire-it:drawing:<id>` — the full JSON for that drawing

That data never leaves this browser. A different device, a cleared site, or a parse failure used to look like “the drawing vanished.” Loading no longer replaces an existing library with the sample kitchen.

**On the hosted app:**

- Clerk identifies the person (`userId`)
- D1 holds one row per drawing: `id`, `user_id`, `name`, `updated_at`, `project_json`
- Users only see their own rows
- Edits save to `localStorage` immediately and debounce a PUT to `/api/drawings/:id`
- First sign-in can upload whatever was already in this browser

## Shipped so far

- **Milestone 1 + tweaks:** Floor-plan cable editor — palette (locations, devices, draggable cables), 1/2/3-gang boxes, load-center panels with numbered breakers, off-drawing stubs, notes, rounded 90° auto-routing with editable bends, loose ends, on-wire labels, and end labels (`A1` / `To B2`).
- **Milestone 2 — Host and accounts:** Hosted at `wire.therobhenry.com` via Cloudflare Worker + D1 + invite-only Clerk auth. The SPA loads `CLERK_PUBLISHABLE_KEY` from `/api/config` at runtime, caches edits locally, debounces saves to `/api/drawings/:id`, and offers to upload existing local drawings on first sign-in.
- **Crisp export:** Whole-drawing vector SVG and high-res PNG export in light or dark.
- **Milestone 3 — Box internals (first pass):** Double-click any box to wire incoming conductors onto device terminals or wire nuts, drag spare nut tips to create pigtails, route conductors cleanly around devices, and export/print box job cards.

## Later (not built yet)

1. **Editor reliability** — remaining cable/internals bugs; comprehensive undo/redo
2. **OAuth** — Clerk social providers, same user id
3. **Light / dark mode** — in-app theme (SVG/PNG export already has light and dark)
4. **Custom colors** — user colors for wires, boxes, notes, and more
5. **Richer devices** — dimmer, fan, and more fixture types
6. **House context** — floor-plan underlay, rooms, multiple pages
7. **Share and print** — shareable JSON, print view
8. **More tldraw-like markup** — pen and non-cable arrows, if notes are not enough

## Data model (kept stable on purpose)

Project JSON is versioned (currently **v4**, with automatic migration from v1–v3) so saved files keep opening across releases. Version 4 stores box-level `nuts`, `splices`, and `pigtails` tied to `{ cableId, conductor }` from the floor-plan graph.

On-wire text is `type` plus optional `label` (`12/2  from brk 29`). Breaker numbers live in the label, not a separate field.
