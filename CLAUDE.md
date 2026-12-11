# SILENCE — project context

@AGENTS.md

An art-directed, scroll-driven WebGL experience about sound environments and health. Not an educational website template. Visual quality and scientific accuracy matter more than the number of sections.

## Non-negotiables

- **Colours (validated by the user, 2026-12-09):** five intensity regimes, each a light/dark pair: QUIET `#E6EFF7`/`#345A7A`, MODERATE `#E8EFE9`/`#4D7157`, LOUD `#FFF2CF`/`#A87916`, VERY LOUD `#F9E6D8`/`#A85D37`, EXTREME `#F3E1E5`/`#99495D`. The light colour is the page ground (`--bg`); the dark one drives particles, waveform and accents (`--accent`). Text ink stays `#42413C`. Boundaries and blending live in `src/data/palette.ts` (single source of truth). Don't add colours outside these pairs without asking.
- **Colour per chapter (user decision, 2026-12-10):** the five pairs belong to Chapter 01 only. Chapters 02–04 use the neutral ink identity: ground `#EEEDE8`, particles `#42413C` (`NEUTRAL`, driven by `StageState.ink`). Large titles take `--accent` (the regime's dark colour, ink in 02–04); body text stays ink. Soft accents for secondary waveform strands and dB-scale bands: QUIET `#A9C6DF`, MODERATE `#B2C9B7`, LOUD `#E8C66E`, VERY LOUD `#E3AA84`, EXTREME `#D9A0AC`.
- **Fonts (changed by the user, 2026-12-10):** Bitcount Prop Single 300 for the large chapter titles only (`--font-title`), Mona Sans for every other text (`--font-display`, `--font-text`), IBM Plex Mono for labels, measurements and the particle glyph atlas. All loaded via `next/font/google` in `src/app/layout.tsx`.
- **Bilingual (EN/FR):** every on-screen string is a `Localized` `{ en, fr }`: data text next to its facts (`soundLevels.ts`, `chapter01.ts`, `palette.ts`), interface text in `UI` (`src/i18n/index.ts`). Render it with `t(value, locale)`, which applies French spacing and keeps numbers with their units. Never add a string in one language only. Source document titles stay in their original language.
- **Units keep their case:** inside uppercase `.mono` labels, wrap units in `<span className="unit">dB(A)</span>`.
- **No** cartoons, mascots, stock photos, realistic renders, generic cards, heavy shadows or decorative gradients. **Exception validated by the user (2026-12-10):** a subtle blurred ground (`backdrop-filter: blur(14px)`, `--bg` at ~58%) under the bottom-right panel, the Chapter 02 exploration overlay and marker labels, to lift text off the particles. Keep it that discreet.
- **Page ground:** soft cloud grain plus a fine 5px dot grid (`body::before/::after` in `globals.css`), tinted by `--accent`.
- **Transformations are particle reorganisations, never cross-fades.** Every environment must be morph-compatible: same particle count, same group budgets (`GROUP_FRACTIONS` in `src/scenes/particles/compose.ts`).
- **Scientific honesty:** dB values are illustrative reference points with ranges and sources (`src/data/soundLevels.ts`, `docs/CONTENT_AND_SOURCES.md`). The waveform is a *visual metaphor*, not a recording. Keep that label visible.
- **Browser research and inspection:** use the Brave Browser MCP (`mcp__browsermcp__browser`, Brave profile "Claude Design Studio") only. Never Chrome or Safari. If Brave isn't connected, launch Brave (`open -a "Brave Browser" --args --profile-directory=Default`) and retry. If it still fails, report it.
- Don't touch `~/portfolio`. All four chapters exist; ask for feedback at visual milestones before major art-direction changes.

## Architecture in one paragraph

All four chapters share one scroll track and one particle engine. Chapter 01 (`chapter01.ts`) keeps its dB-driven model; chapters 02–04 (`chapter02.ts`, `chapter03.ts`, `chapter04.ts`) follow the shared `NarrativeChapter` model (`src/data/narrative.ts`). `src/data/story.ts` places them end to end, normalises keyframes, statements and steps to one progress value and builds the single environment list (Chapter 01 stages 0–10, Chapter 02 11–17, Chapter 03 18–23, Chapter 04 24–28). React renders static markup once (`components/story/Story.tsx`). `components/story/controller.ts` owns the render loop: it reads the raw ScrollTrigger progress, damps it, samples `STORY_KEYFRAMES` into a `StageState`, applies the optional exploration override (Chapter 02 markers), pushes that to `SilenceStage` (Three.js), and writes DOM text and opacity imperatively. It sets `html[data-chapter]` (1–4) and `html[data-finale]`; CSS swaps labels with `.only-ch1`…`.only-ch4` / `.not-ch1`. Components mark dynamic nodes with `data-node="…"` and the controller collects them. **No React state changes per frame.**

The engine:
- `ParticleMorphSystem` holds N environments as `PointCloud`s (positions, glyph, size, flex, group). It uploads pair A/B and animates in the vertex shader: per-particle delay, smootherstep, noise-bent flight, collapse to "." while travelling, wind and idle motion.
- Glyphs come from a runtime canvas atlas rendered in IBM Plex Mono.
- Chapter 02 tags: every `PointCloud` carries `regions` (anatomical id, `src/scenes/anatomy/regions.ts`, 0 = untagged) and `paths` (pathway id + fraction). The shader uses them for region highlight/dim (`uFocusA/B`), the heart rhythm (`uPulse`, displacement around the `heart` anchor), signals travelling along pathways (`uSignal`) and the brain network flicker. Environments can expose `anchors` (marker positions, heart centre).

## Chapter 02 rules

- **Colour:** neutral ink identity (see Non-negotiables).
- **Science:** every panel step has `sources` and an `evidence` status (`established`, `association`, `emerging`), shown on screen. Never claim individual predictions from population associations. The pulse, the travelling signals and the brain network are labelled as illustrative.
- **Anatomy** is procedural (`src/scenes/anatomy/geometry.ts`: union-of-solids surfaces, pathways), simplified and not to scale; say so on screen.

## Chapters 03 and 04 rules

- **Chapter 03 — The Mind:** every structure is a conceptual metaphor, never a brain scan or measured activity; the title card, first step and top-right label say so. `fragment` (stress, concentration) and `order` (sleep, well-being) drive particles and waveform. Population findings are never individual predictions; mental-health evidence is flagged as uncertain.
- **Chapter 04 — The Solution:** ordered and stable; `order` rises to 1 at the end and the waveform becomes one calm line. Acoustic visuals are illustrations of principles, not simulations. Only cite values verified in a primary source (the WHO 2018 guideline values are not cited).
- **Waveform:** one system for the whole story; per chapter it follows intensity (01), the pulse (02), fragmentation (03), order (04). The pointer ripple is subtle and off under reduced motion.

## Adding an environment

1. Create `src/scenes/environments/<name>.ts` exporting an `EnvironmentDefinition` built with `composeEnvironment(rng, count, parts)`. It must fill all three groups: `core` (the main object), `surround` (architecture and landscape), `atmosphere` (air, dust, smoke). Anatomical environments tag parts with `style.region` and emit `path` values for pathways.
2. Add it to the chapter's environment list and add keyframes/beats (story.ts offsets stage indices for chapters 02–04).
3. Chapter 01: add or update its entry in `SOUND_LEVELS` with range, sources and `implemented: true`. Chapters 02–04: add steps with sources and evidence in the chapter file; register new sources in `SOURCES` (`soundLevels.ts`).
4. Run `npm test` (count, group and determinism invariants) and check it in Brave.

## Commands

`npm run dev` (http://localhost:3000) · `npm test` · `npm run lint` · `npm run typecheck` · `npm run build` (static export to `out/`; deployed to GitHub Pages by `.github/workflows/deploy.yml`, base path from `PAGES_BASE_PATH`). Assets used from CSS go in `src/assets/`, not `public/`.

Keep `PROJECT_STATUS.md` updated after each working session.
