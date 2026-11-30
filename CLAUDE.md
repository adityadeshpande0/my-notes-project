# Stackscape: conventions for Claude

Visual, interactive notes for learning **React** and **DSA**. The owner is learning React while
building this, so the codebase is part of the curriculum.

## Stack

Vite 8 · React 19 · TypeScript · React Router 8 (`react-router`) · Tailwind CSS 4 (CSS-first config
in `src/styles/index.css`) · MDX (`@mdx-js/rollup` + frontmatter + GFM) · Shiki (build-time, via
`@shikijs/rehype`) · Framer Motion (`motion`) · React Three Fiber + drei · Vitest · ESLint + Prettier.
State: React state/hooks first; Zustand only if global state really grows.

## Commands

`npm run dev` · `npm run build` · `npm run typecheck` · `npm run lint` · `npm test` · `npm run format`

## Layout

- `src/app/` router, layout, providers (theme context)
- `src/components/` generic UI (Card, Chip, Callout, mdx-components)
- `src/visualizers/<topic>/` step generators + 2D/3D renderers. `core/` holds `useStepper`, `StepControls`,
  `viz.css` (the `.viz` card styles), `Quiz` (end-of-note self-check), `memory/` (`MemoryBox`,
  `HeapCard`, `RefArrows`: the JavaScript course's shared way to draw variables and objects), `flow/`
  (`FlowNode`, `FlowEdge`: flowchart pieces for decisions and loops) and `colors.ts` (`C` tokens, `alpha()`, `mix()` for inline/SVG colours).
  A note imports its visualizers directly (`import { X } from '../../visualizers/<topic>'`) so they stay in
  that note's lazy chunk; don't register them globally in `mdx-components`.
- `src/three/` shared 3D bits (always lazy-loaded)
- `src/content/{fundamentals,javascript,dsa,react}/*.mdx` notes (tracks are defined in `src/lib/types.ts` `TRACKS`); `src/lib/` content loading + pure helpers
- `plugins/content-manifest.ts` exposes all notes' frontmatter as `virtual:content-manifest`;
  note bodies are lazy chunks loaded via `import.meta.glob` in `src/lib/content.ts`

## Content

Frontmatter: `title`, `track` (must match folder), `level` (beginner|intermediate|advanced), `order`,
`summary`, `tags`, `complexity: { time, space }`. The build fails on missing or invalid fields.
Page template: Intuition → Interactive visual → How it works → Code → Complexity → Common mistakes
→ Try it → Quick self-check. `<Callout kind="tip|note|warning">` is available in every note.
Explain jargon on hover with `<Term id="big-o">Big-O</Term>` (shared definitions in
`src/content/glossary.ts`) or `<Term tip="...">word</Term>` for one-offs. Never start a line with
`<Term`: MDX then treats it as a block. Prettier skips `.mdx` for this reason.
Readers see each track as a **collection**: a learning path of modules (groups) and numbered steps
(topics). Collection pages draw the path, with a Path / Map switch (`?view=map`): the map
(`pages/track/PathMap.tsx`) shows the whole collection as a tree of pinned notes, its lines drawn
in CSS (`.map-*`); each note shows the path in its left sidebar and ends with
the next step. Reading history (which steps you opened) is kept only in localStorage
(`lib/readingHistory.ts`). The curriculum (every track split into groups, written and planned topics in order) lives in
`src/lib/roadmap.ts`; `lib/curriculum.ts` merges it with the written notes. The navbar menu, phone
sidebar, home contents and track pages all read it. Add new topics there.
Landing page voice: plain, specific, human. No emoji or gradient text. Cards must say something specific
(a real step, a real reader, a real number), never generic "feature" filler.

## Theme ("Paper Lab" light default, "Midnight Lab" dark)

Tokens are CSS variables on `[data-theme]`, mapped to Tailwind colors: `bg`, `elevated`, `surface`,
`border`, `text`, `muted`, `accent` (purple) + `on-accent`, `accent-2` (mint), `lime` + `on-lime`,
`ink` + `on-ink` (black tile; flips light in dark mode), `warn` (amber), `danger` (coral), `success`
(green), `violet`, `pink`, and six pastel note tones `note-{peach,blue,lilac,mint,sun,rose}` each with
a `-ink` shade. Never hard-code hex values in components; in visualizers use `C.*` from
`visualizers/core/colors.ts`, applied via `style` in SVG.
**Visualizer semantics are fixed:** mint = current, amber = comparing, coral = swapping, green = done,
always paired with a label, icon, or shape. Fonts: Space Grotesk (headings), Inter (body),
JetBrains Mono (code/data). Radius: `rounded-card` 18px, `rounded-btn` 12px, `rounded-note` 22px,
`rounded-bento` 28px, chips and main buttons full. Shadows: `shadow-paper` / `shadow-paper-lift`
(soft drop shadows), `shadow-glow` sparingly. Glass (`.glass`: frosted panel, with a solid fallback)
only on a few large surfaces: the collection page header, its sticky module navigation, and the
visualizer control bar. Never on repeated cards (blur is costly). Put `.glass-glows` (cheap gradient
glows, `--glow-1` = collection ink) behind it inside an `isolate` wrapper so there's colour to frost.

**Card system** (`src/components/`), a blend of two looks:
- `Bento`: bold tiles (`accent` purple, `lime`, `ink`, `paper`) for highlights only: the home hero,
  a closing call to action.
- `PinnedNote`: white frame + pastel panel + pin or tape, slightly tilted (straightens on hover or
  when `active`). For anything read in order: steps, modules, "what's next".
- `ExploreCard`: pastel panel with title, text and tag pills, white footer link ("Explore →").
- `TreeMap`: a tree of notes (root → branches → leaves) with dashed lines drawn in CSS (`.map-*`);
  top-down from xl, rows from md, a file tree on phones. Used by the collection Map view.
- Home collections (`pages/home/CollectionsMindMap.tsx`): a mind map with curved, coloured SVG lines
  measured from the laid-out notes (`useLayoutEffect` + `ResizeObserver`). It plays a tour by itself
  (each collection opens in turn, modules and lines appearing one by one) with a Pause button; it
  waits off screen / tab hidden, stops when a collection is clicked, and is off with reduced motion.
- `tones.ts`: the pastel tones as full class names (`TONES`), `toneAt(i)`, and `TRACK_TONES` (each
  collection keeps one colour everywhere).

Where they're used: home (bento hero, reader explore cards, collections as a mind map, notebook
log as small pinned notes), collection pages (lime progress tile, modules
in `toneAt(i)` colours, steps as pinned notes), note pages (title tile in the collection's colour,
`Callout` as a taped sticky note, "what's next" as taped notes). Visualizer cards (`.viz`) are paper
cards with pill buttons; module colours match between collection pages and menus.

## Visualizer pattern

`algorithm (pure generator yielding Steps)` → `useStepper(steps)` → `Renderer (2D or 3D)`.

- Generators are plain TS, no React, unit tested with Vitest (e.g. last step is sorted).
- Each Step carries the data snapshot, highlight indices, `line` (pseudocode) and `message`.
- `useStepper`: play/pause/next/prev/reset/speed/seek via `useReducer` + `useEffect` timer.
- 2D and 3D renderers take the _same_ step and only draw it.
- `<Visualizer>` shell: control bar, speed, 2D/3D toggle, editable input, pseudocode, caption.

## Performance rules (non-negotiable)

- All three.js code lazy-loaded (`React.lazy` + `Suspense`); never in the initial bundle.
- Visualizers use `<Canvas frameloop="demand">`; the hero may use `"always"` but pauses off-screen / tab hidden.
- `dpr={[1, 1.75]}`; use `<Instances>` for many identical meshes.
- Respect `prefers-reduced-motion` (no camera flights, auto-rotate, bloom; default to 2D).
- Every 3D visual has a 2D fallback; weak devices (no WebGL2 / low cores) default to 2D.
- Targets: Lighthouse perf ≥ 90 on home, 60fps playback, initial JS < 200KB gzipped.

## Definition of done

Works from 360px wide · keyboard accessible (space = play/pause, arrows = step) with visible focus ·
reduced-motion path · no console errors · `tsc` passes · tests pass · checked on the live URL.

## Working agreement

- **Teach as you build:** when introducing a React concept, explain it in 2–3 sentences and why it's used here.
- Small, reviewable steps: one feature per commit, clear messages.
- Leave one or two small pieces per phase for the owner to write; review their code kindly and specifically.
- Simple, readable code over clever; comment where a learner might get lost.
- Never trade the performance rules for visual flair.
