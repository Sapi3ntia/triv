# World Atlas — geography explore + quiz engine/ still dont know rly

An interactive, map-based general-knowledge app. It's built as a **data-driven engine**,
not a set of one-off screens: every category (rivers, mountains, capitals, …) is described
by a small **descriptor**, and the map, sidebar, detail panel and quiz modes are all generic
over it.

**Adding a category = a descriptor + a data pack. Adding a quiz type = one generator +
one player.** Neither touches existing categories.

> Looking for what's left to build, known gotchas, and dev notes? See **[HANDOFF.md](./HANDOFF.md)**
> (the dev manual). This README describes what exists today; HANDOFF tracks the moving parts.

## What's in it today

**8 categories**, each driven by one descriptor + one data pack:

| Category   | Geometry         | Explore | Locate | Rank | Identify | Match |
|------------|------------------|:-------:|:------:|:----:|:--------:|:-----:|
| Rivers     | line             | ✓ | ✓ | ✓ |   |   |
| Mountains  | point            | ✓ | ✓ | ✓ |   |   |
| Deserts    | polygon          | ✓ | ✓ | ✓ |   |   |
| Lakes      | point            | ✓ | ✓ | ✓ |   |   |
| Waterfalls | point            | ✓ | ✓ | ✓ |   |   |
| Volcanoes  | point            | ✓ | ✓ | ✓ |   |   |
| Capitals   | point            | ✓ | ✓ | ✓ |   | ✓ |
| Flags      | none (gallery)   | ✓ |   |   | ✓ |   |

Each row is *derived*, not hand-wired: a mode lights up only if the descriptor's attribute
roles support it (`deriveModes` in `src/lib/config/schema.js` ⨯ what the quiz registry
actually implements).

- **Explore** — features on a world map (or a card gallery for non-geo categories) plus a
  ranked, scrollable sidebar. Hover (map *or* list) to highlight, click to zoom. A continent
  legend filters the set; **"Select all"** shows every group and labels every feature on the
  map at once (toggle off with a second click or "None").
- **Rank** — "put these in order by length / elevation / population …" (any rankable attr).
- **Locate** — "click X on the map" (any mappable category).
- **Identify** — "which country is this flag?" (any category with an `image` attr).
- **Match** — pair each name with its partner, e.g. country ⇄ capital (any `match` attr).
- **Difficulty tiers** — quizzes for a category that has a `difficulty` attribute offer
  All / Easy / Medium / Hard, scoped from a prominence proxy. Best score is kept per tier.
- **Day/night map** — a topbar 🌙/☀️ toggle swaps the base map between dark and light;
  the choice is persisted.

## Run it

```bash
npm install
npm run data    # build static/data/*.geojson (curated attrs ⨝ geometry)
npm run dev     # http://localhost:5173
```

`npm run build` runs the data step then builds a static SPA into `build/`.

## How it fits together

```
descriptor (src/lib/config/categories/*.js)         ← declares geometry, data url, and
   │   attributes with ROLES: name/rank/group/color/match/image/blurb/difficulty
   ▼
engine (src/lib/engine/)
   ├─ MapController.js         generic MapLibre layers for line|point|polygon (+ labels,
   │                           day/night base-style swap)
   ├─ questionRegistry.js      mode id → { generate, player, supports(descriptor) }
   ├─ generators/*.js          pure: (entities, descriptor) → question  (rank|locate|identify|match)
   └─ session.svelte.js        per-round score / streak
   ▼
stores (src/lib/stores/)
   ├─ ui.svelte.js             sidebar width/collapse + map theme (localStorage)
   └─ scores.svelte.js         best result per category:mode:tier (localStorage)
   ▼
ui (src/lib/components/)
   ├─ AppShell + Sidebar       resizable/collapsible shell, day/night toggle
   ├─ explore/{EntityList,EntityDetail,GalleryStage,GroupFilter}   render from the descriptor
   └─ quiz/modes/{Rank,Locate,Identify,Match}Player                render a question
   ▼
routes  /  ·  /explore/[category]  ·  /quiz/[category]/[mode]
```

## Add a new category (the whole workflow)

1. **Data:** add `scripts/build/categories/<id>.mjs` exporting `{ id, build() }` that emits
   a FeatureCollection with plain attribute properties; register it in `scripts/build-all.mjs`.
2. **Descriptor:** add `src/lib/config/categories/<id>.js` (geometry, data url, attributes
   with roles); register it in `categories/index.js`.
3. `npm run data` — done. It appears on the home page with Explore + every quiz mode its
   attributes support. No UI code changes.

## Add a new quiz mode

Add a generator in `src/lib/engine/generators/`, a player in `src/lib/components/quiz/modes/`,
one entry in `questionRegistry.js` (`generate` + `player` + `supports(descriptor)`), and — if
it keys off a new capability — one line in `deriveModes`. Every category that qualifies picks
it up automatically.

## Conventions

- **Colours live once** in `src/lib/config/tokens.js`, imported by both the UI and the build
  scripts. Re-theming or re-ranking never needs a data rebuild (the map derives colour and the
  list derives rank from the descriptor at runtime).
- App is **client-only** (`ssr=false`; MapLibre is browser-only), shipped as a static SPA via
  `@sveltejs/adapter-static` with an `index.html` fallback.

## Data sources

- River geometry: Natural Earth 50m rivers/lake centerlines (public domain), cached in
  `scripts/cache/` for offline-reproducible builds.
- Other categories: curated points/polygons.
- Base map: MapLibre GL + free, key-less CARTO vector styles (dark-matter / positron).
- Attributes (lengths, elevations, populations) are commonly-cited approximations — see
  HANDOFF for the accuracy caveat.
