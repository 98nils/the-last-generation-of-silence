# SILENCE

An immersive, science-based digital experience about the world's sound environments and their effects on the human body, mental health and everyday life.

**Current milestone:** the complete experience, four chapters on one scroll track, in English and French.

1. **The World of Sound** — from a cabin at 10 dB to a siren at 110 dB, through a library, a home, a suburb, a restaurant, a street, traffic, a metro, a motorcycle and a concert. Five intensity colours, an interactive dB scale.
2. **The Human Body** — the ear, the brain, the heart and the nervous system, with explorable markers.
3. **The Mind** — stress, sleep, concentration, emotions and well-being, drawn as abstract particle structures (metaphors, not scans).
4. **The Solution** — individual protection, acoustic design and quieter cities, then a final screen: *The future is not louder.*

One set of ASCII particles reorganises between every scene; one particle waveform follows the whole story. Every claim is sourced on screen with its evidence status.

---

## Requirements

- Node.js ≥ 20 (developed on Node 24)
- npm ≥ 10
- A WebGL-capable browser (a static ASCII fallback is shown otherwise)

## Install & run

```bash
cd ~/Desktop/SILENCE
npm install
npm run dev
```

Open **http://localhost:3000**.

To reopen the project in Claude Code:

```bash
cd ~/Desktop/SILENCE && claude
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (Turbopack) on port 3000 |
| `npm run build` | Static export to `out/` (`output: "export"`) |
| `npm run start` | Serve `out/` locally (`npx serve`) |
| `npm run lint` | ESLint (Next + React Compiler rules) |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Vitest unit tests for the particle engine, correspondence, timeline and fallback |

## Deploying to GitHub Pages

The site is a static export (`next.config.ts`: `output: "export"`, `trailingSlash`, unoptimised images). `.github/workflows/deploy.yml` builds and publishes it on every push to `main`.

- The base path comes from `PAGES_BASE_PATH`, which the workflow takes from `actions/configure-pages` (`/the-last-generation-of-silence` for a project site). Locally it is empty.
- To test the export under the sub-path: `PAGES_BASE_PATH=/the-last-generation-of-silence npm run build`, then serve the folder that *contains* a link named `the-last-generation-of-silence` pointing to `out/`.
- Assets referenced from CSS live in `src/assets/` (bundled, so they get the base path); `public/` is only for files referenced with the base path applied.
- In the repository: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
- URL: `https://<username>.github.io/the-last-generation-of-silence/`.

## Debug helpers

- `?particles=12000` overrides the particle budget (e.g. `http://localhost:3000/?particles=12000`).
- `?motion=reduce` forces the reduced-motion mode; `?render=ascii` forces the no-WebGL fallback.
- In development, `window.__silence` exposes `{ stage, budget, scrollTo, chAt, CHAPTER_ENTRY, … }` in the console (`__silence.scrollTo(__silence.chAt(3, 1000))` jumps into Chapter 03).

## Dependencies (and why)

| Package | Reason |
|---|---|
| `next`, `react`, `react-dom` | App framework, static prerender, `next/font` self-hosting |
| `three` | WebGL renderer, BufferGeometry, ShaderMaterial for the GPU particle system |
| `gsap` (ScrollTrigger) | Robust scroll measurement (resize, font load, mobile URL bar) |
| `vitest` (dev) | Unit tests for the deterministic engine code |

React Three Fiber and Drei were deliberately **not** added. The stage is a small imperative Three.js class driven by a render loop outside React, which avoids re-renders during scroll. See `docs/TECHNICAL_ARCHITECTURE.md`.

## Project map

```text
src/
├── app/                         layout (fonts), page, global styles
├── components/
│   ├── story/                   Story (markup for all chapters) + controller.ts (runtime loop)
│   ├── chapters/chapter-01/     Hero
│   ├── chapters/chapter-02/     body markers, exploration overlay
│   ├── chapters/chapter-04/     final screen (Finale)
│   ├── ascii-engine/            no-WebGL fallback: CPU ASCII rasteriser
│   ├── waveform/                waveform readout (DOM slot + counter)
│   ├── data-visualization/      dB scale, environment panel
│   ├── typography/              editorial statements, chapter title cards
│   └── layout/                  top bar
├── scenes/
│   ├── SilenceStage.ts          renderer, camera, scissored waveform pass
│   ├── particles/               morph engine, shaders, glyph atlas, samplers, composition
│   ├── environments/            kit.ts + one file per scene (Ch. 01–02), mind.ts (Ch. 03), solution.ts (Ch. 04)
│   ├── anatomy/                 Chapter 02 geometry toolkit, body, region ids
│   ├── transitions/             correspondence (Morton ordering, delays), timeline
│   └── waveform/                particle waveform system
├── data/                        chapter01–04, narrative (shared chapter model), story (one track), sound levels + sources, palette
├── hooks/                       useScrollProgress (ScrollTrigger)
├── types/  utils/
tests/                           engine.test.ts, chapter02.test.ts, story.test.ts
docs/                            art direction, architecture, sources, roadmap, milestone screenshots
```

## Documentation

- `PROJECT_STATUS.md`: what's done, known issues, next steps
- `CLAUDE.md`: persistent context and rules for AI-assisted development
- `docs/ART_DIRECTION.md`: visual identity
- `docs/TECHNICAL_ARCHITECTURE.md`: rendering strategy
- `docs/CONTENT_AND_SOURCES.md`: scientific content and verification
- `docs/DEVELOPMENT_ROADMAP.md`: phases and milestones
