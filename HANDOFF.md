# HANDOFF — dev manual & to-do

The one forward-looking doc. **README** says what the app *is* and how to run/extend it;
**this** file says what's been done lately, what's left, and the non-obvious things to know.
Keep it the single source for the to-do list — don't scatter "next ideas" back into the README.

Last updated: 2026-06-30.

---

## 1. Where things stand

The engine is data-driven and stable: 8 categories, 5 interaction modes (Explore + Rank,
Locate, Identify, Match), difficulty tiers, per-tier best scores, and a day/night map. The
production build is clean (`npm run build`). Category/mode matrix lives in the README.

**Shipped in the last session:**
- **Day/night map** — topbar 🌙/☀️ toggle swaps CARTO dark-matter ⇄ positron; persisted in
  `ui.svelte.js`. `MapController` rebuilds its layers on the style swap (see gotcha #1).
- **Legend "Select all" labels the whole map** — one click shows every continent group *and*
  draws a name label on every feature; a second click (or "None") turns labels off. Labels
  honor the active continent filter and survive theme swaps. See `MapController.setLabels`.
- **Bigger, scrollable legend + list** — chips and ranked names enlarged; both areas scroll
  when long; empty-selection state handled.
- **Removed a duplicate quiz** — Flags no longer offered the country⇄capital Match (that's
  the Capitals category's job and was off-theme for Flags). Flags now derives `explore,
  identify` only.

---

## 2. Deploying / updating the live site

Live at **https://Sapi3ntia.github.io/world-atlas/**, hosted on GitHub Pages from the
`gh-pages` branch. The `main` branch holds the source.

**To update it: `npm run deploy`.** That builds with the right base path and force-pushes the
output to `gh-pages` (`scripts/deploy-pages.sh`). Everything is derived from the `origin`
remote, so renaming/forking the repo needs no edits.

- **Local dev is unchanged** — `npm run dev` serves from `/` because the base path is empty
  unless `BASE_PATH` is set. The deploy sets `BASE_PATH=/<repo-name>` only for the production
  build, so there are no `/world-atlas` paths hard-coded anywhere.
- **Renaming the repo / moving to the root user site needs no code edits** — `BASE_PATH` is
  derived from the repo name and `paths.base` (in `vite.config.js`) reads it; at the root site
  the base path is just empty.
- The deploy copies `build/index.html` → `build/404.html` so deep links (e.g.
  `/world-atlas/explore/rivers`) resolve through the SPA router, and writes `.nojekyll` so Pages
  keeps SvelteKit's `_app/` directory.

> **Optional upgrade — push-to-main auto-deploy.** A GitHub Actions workflow can rebuild and
> deploy on every push to `main` (no manual `npm run deploy`). It wasn't added because the PAT
> in use lacks the `workflow` scope (GitHub blocks pushing `.github/workflows/*` without it).
> To enable: grant the token `workflow` scope, then add a Pages workflow that runs the same
> build with `BASE_PATH=/${{ github.event.repository.name }}` and deploys `build/` via
> `actions/deploy-pages`, and switch the Pages source from "branch" to "GitHub Actions".

## 3. Open to-dos (next phase)

Roughly in priority order. Each is small and localized.

1. **Live browser QA — never done in-session** (the Chrome extension wasn't connected).
   Run `npm run dev` and verify on a map category (e.g. `/explore/rivers`):
   - 🌙/☀️ swaps tiles while zoom/highlight/continent-filter stay put;
   - "Select all" labels every feature, labels render with a real font (not boxes) on **both**
     day and night, and respect the continent filter;
   - the Locate quiz map also follows the theme toggle.
   The label font is hard-coded to `Open Sans Regular` (in both CARTO glyph sets) — if labels
   come up blank, that font name is the first thing to check in `MapController._addLabelLayer`.

2. **`Confetti.svelte` is dead code.** It's imported nowhere; the round-complete screen uses a
   text "🏆 New best score!" ribbon instead (`quiz/[category]/[mode]/+page.svelte`). Either
   wire it into the new-best branch of the summary, or delete the component. Decide and do one.

3. **Odd-one-out quiz mode.** Placeholder already reserved (`questionRegistry.js`: "oddOneOut
   drops in here later"), and every category carries a `group` role (continent) that's exactly
   the input it needs. To add it: a generator (pick N from one group + 1 from another), a
   player, a registry entry, and one `deriveModes` line keyed off the `group` role. No category
   edits needed — they all light up automatically.

4. **Data accuracy pass.** All non-river attributes are curated approximations and the packs
   are small (13–26 features each). Fine for a quiz, but worth a sourcing/QA pass before
   leaning on exact numbers, and worth growing the packs for replay variety.

5. **More categories.** Each is just a descriptor + data pack (README has the workflow).
   Candidates that fit the existing roles cleanly: seas/oceans, mountain ranges, landmarks
   (a good Identify candidate if given an `image` attr).

6. **(Stretch) Spaced repetition / weak-spot review** over `scores.svelte.js` — bias question
   selection toward categories/items the player misses. The score store is already keyed by
   `category:mode:tier`, so the data is there.

---

## 4. Dev notes & gotchas

0. **Base path / asset URLs.** The app may be served from a sub-path (`/world-atlas` on Pages).
   `vite.config.js` sets `paths.base` from `BASE_PATH`. Anything that points at a static asset
   or an internal route must go through `base` (`import { base } from '$app/paths'`): data
   fetches use `base + descriptor.data`, and every internal `<a href>` is `{base}/…`. Descriptor
   `data:` fields stay as plain `/data/x.geojson` — base is applied centrally at the fetch, so
   adding a category needs no base-path awareness. **New internal links/asset refs must use
   `base`, or they'll 404 on the live site while working fine in dev.**
1. **`map.setStyle()` wipes all custom sources/layers.** This is why the day/night toggle
   doesn't just call `setStyle` — `MapController` stores the current descriptor/geojson/filter/
   highlight/labels and re-runs `_install()` on the `style.load` event to rebuild everything.
   Any new map feature must be re-applied there too, or it vanishes on the first theme swap.
2. **Event handlers are re-wired on every `_install`.** `_wireEvents()` detaches the previous
   layer-scoped listeners before re-adding, so style swaps don't stack duplicate handlers.
3. **Empty continent selection is valid** ("show nothing"), distinct from "all selected". The
   map filter, the list, and the gallery all treat the active set literally.
4. **Colours are defined once** in `tokens.js` and imported by both the runtime UI and the
   Node build scripts. Don't fork a second palette — re-theming should never need a data rebuild.
5. **Client-only.** `ssr=false`; MapLibre is browser-only. `localStorage` reads are guarded for
   safety but effectively always available on mount.
6. **Modes are derived, not listed.** `deriveModes` (capabilities) is intersected with the
   quiz registry (implementations). A category gains/loses a mode purely by what attribute roles
   its descriptor declares — keep that the single lever; don't special-case categories in the UI.

---

## 5. Quick map of the moving parts

- Add a category / add a quiz mode → **README** (stable workflows).
- Map rendering, labels, theme swap, filters → `src/lib/engine/MapController.js`.
- What modes exist → `src/lib/engine/questionRegistry.js` (+ `generators/`, `quiz/modes/`).
- What lights up a mode → `deriveModes` / role definitions in `src/lib/config/schema.js`.
- Persisted state → `src/lib/stores/{ui,scores}.svelte.js`.
