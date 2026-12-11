# Project status

_Last updated: 2026-12-10 (session 5: the complete experience, chapters 01–04)_

## Current state

**Milestone reached: all four chapters are built on one scroll track. Awaiting review.**
Chapter 01 (The World of Sound, 10 → 110 dB, now with public transport at 85 dB) → Chapter 02 (The Human Body) → Chapter 03 (The Mind) → Chapter 04 (The Solution) → final screen ("The future is not louder.") with links back to every chapter. One particle engine, one waveform, 29 environments (11 + 7 + 6 + 5).

Run it with `npm run dev`, then open http://localhost:3000. Work is on branch `feat/40db-quiet-home`. Nothing is committed yet.

## Completed

### Session 6 (2026-12-11): GitHub Pages preparation
- **Static export:** `next.config.ts` now sets `output: "export"`, `basePath` from `PAGES_BASE_PATH`, `trailingSlash: true` and unoptimised images. `cacheComponents` and `partialPrefetching` were removed because Next 16 does not support them with static export; the single page didn't use them.
- **Assets:** the two page-ground textures moved from `public/textures/` to `src/assets/textures/`, referenced relatively from `globals.css` so the bundler serves them under the base path. `public/.nojekyll` added.
- **Workflow:** `.github/workflows/deploy.yml` (checkout v7, setup-node v7 with Node 24, configure-pages v6, upload-pages-artifact v5, deploy-pages v5). Runs on push to `main` and manually; installs with `npm ci`, runs the tests, builds, publishes `out/`.
- `npm run start` now serves `out/` (`next start` does not work with a static export).
- **Checked:** lint, typecheck, 117 tests, `PAGES_BASE_PATH=/the-last-generation-of-silence npm run build` → `out/` (47 files, 1.9 MB). Served under the sub-path locally and opened in Brave: 0 failed requests, fonts and textures load, WebGL on, chapters 01–04 and the final screen reached through the chapter buttons, no console errors; 390×844 and 768×1024 iframes without horizontal overflow. No secrets or personal data in the repository files or in `out/`.
- Not checked: the real GitHub Pages deployment (no repository yet).

### Session 5b (2026-12-10): polish after approval
- The user approved chapters 03–04 and the finale ("Looks good, go on").
- **Reduced motion:** URL switches `?motion=reduce` and `?render=ascii` for testing. Checked in Brave with `?motion=reduce`: two canvas frames 1.5 s apart are identical. The waveform's segment snapping and transients were still jumping, so they now hold still under reduced motion.
- **Morph choreography:** neighbouring particles share one bent flight path, so transitions read as streams rather than a uniform cloud. Each particle's flight is shorter (`uSpan` 0.42 → 0.34), so the departing and arriving structures stay legible longer. Glyphs collapse to "." only at the peak of flight. Frame `39`.
- **Tram (Chapter 04 street):** now has twice the points, two pairs of doors, sloped cab ends and a pantograph; the overhead wire moved to the street layer. Frame `38`.
- **Accessibility:** titles split over several lines now read with spaces ("The world of sound", not "worldof"). Headings follow H1 → H2 (chapter titles, Chapter 01 statements) → H3 (statements in chapters 02–04).
- Lint, typecheck, 117 tests and the production build are clean.

### Session 5 (2026-12-10): master brief, complete experience
- **User decisions:**
  - Fonts unchanged (Bitcount for big titles, Mona Sans, Plex Mono).
  - Chapters 02–04 use the neutral ink identity (#EEEDE8 ground, #42413C particles); the five sound palettes stay with Chapter 01.
  - Big titles take the regime's dark colour; body text stays ink; the light accents colour the secondary waveform strands and the dB-scale bands.
- **Engine:**
  - `StageState.ink`, `fragment` and `order`;
  - `paletteAt(dB, out, ink)` blends to `NEUTRAL`; palettes gain a `soft` accent.
  - Morph shader: an ambient clock that slows with order, spatial shards for fragmentation, idle motion damped by order.
  - Waveform: fragmentation (Ch. 03), order toward one clean slow sine (Ch. 04), a ripple under the cursor or finger (`pokeWave`).
- **Chapter 01:**
  - `metro` environment (85 dB, public transport; Neitzel 2009 NYC transit measurements);
  - the logarithm statement now separates sound pressure level, perceived loudness and pitch;
  - the dB scale is interactive (one keyboard-accessible button per level).
- **Chapter 02:** moved onto the shared `NarrativeChapter` model; arousal palette removed (neutral identity); real Chapter 03 teaser.
- **Chapter 03 — The Mind** (`chapter03.ts`, `environments/mind.ts`):
  - network, stress shards, sleep hypnogram (illustrative), focus (scatter → sphere → grid), emotion clusters, balanced shell;
  - 6 statements, 15 steps (Münzel 2014, Basner 2014, Basner & McGuire 2018, Klatte 2013, Kumar 2012, Janata 2009, Billig 2022, Buxton 2021, Hegewald 2020, Clark & Paunovic 2018, EEA 2025).
- **Chapter 04 — The Solution** (`chapter04.ts`, `environments/solution.ts`):
  - ordered lattice, protected figure, acoustic room (absorbers, diffuser, baffles, double wall, rays thinning per reflection), quiet street (tram, cycle lane, planted buffer, park), finale wave with echoes of the four chapters;
  - 4 statements, 14 steps (WHO safe listening, WHO hearing, NIOSH engineering controls, WHO Europe, BB93, EEA 2025 report and press release, EU Environmental Noise Directive);
  - final screen with the user's message, revisit links and back to top.
- **Interface:** chapter index 01–04 in the top bar; per-chapter labels and waveform notes; focus ring; French spacing for %, « ».
- **Architecture:** `src/data/narrative.ts` (shared chapter model); `story.ts` places N chapters; the controller detects chapters 1–4.
- **Checked in Brave** (1800×1045 desktop):
  - every Chapter 03 and 04 section, the 02→03 transition, the finale, EN and FR;
  - chapter links, revisit links and the dB-scale buttons;
  - 390×844 and 768×1024 iframes (Chapter 03 stress, finale), no horizontal overflow;
  - WebGL fallback in the tablet iframe (forced context loss): ASCII art shown, text and panel keep updating.

  Frames `25`–`37` are in `docs/milestones/`.
- **Numbers:** 117 unit tests (new `story.test.ts`: environment invariants, track order, chapter detection, bilingual content, sources, palette). Lint, typecheck and production build are clean. About 120 fps on this Mac in chapters 01–04.

### Session 4 (2026-12-10)
- **Visual refresh (user request):**
  - Bitcount Prop Single 300 for the big titles, Mona Sans for all other text; Plex Mono kept for labels and glyphs.
  - Page ground with cloud grain and a 5px dot grid (after degreesofconsequence.com).
  - Corner ticks around the left text blocks; blurred ground under the bottom-right panel.
  - CLAUDE.md updated for the two rule changes.
- **Chapter 02 — The Human Body:**
  - Engine: per-particle `regions` and `paths` tags; a shader layer for region focus and dim, heart rhythm, travelling signals and network flicker; environment `anchors`; `SilenceStage.projectAnchor()`.
  - Geometry toolkit (`src/scenes/anatomy/`): union-of-solids surfaces, pathways, fbm gyri, contour bands.
  - Environments:
    - `signalField`
    - `humanBody` (skin contours plus faint ear, brain, heart, arteries and nerves)
    - `ear` (pinna, canal, eardrum, ossicles, 2¾-turn cochlea with hair-cell rows, semicircular canals, auditory nerve; one signal pathway from the wavefronts to the nerve)
    - `brain` (hemispheres drawn by gyri, cerebellum, brainstem, thalamus, amygdala and hippocampus, ascending auditory pathway, an illustrative network)
    - `heart` (ventricles, atria, great vessels, coronary arteries, conduction pathway firing per beat, cardiac sympathetic and vagal nerves)
    - `nervousSystem` (brain, cord and roots, sympathetic chains with ganglia, vagus and sacral outflow, peripheral branching)
    - `humanBodyOutro`
  - Narrative:
    - chapter title card, 10 statements, 19 panel steps with sources and an evidence status (established, observed association, emerging), all EN/FR;
    - conclusion with a Chapter 03 teaser.
  - Interaction:
    - scroll-driven cameras;
    - region highlights per step;
    - four markers on the body figure (hover previews, click opens an overlay with "Back to the body" and "Read the section"; Escape or scrolling closes it);
    - the waveform beats with the heart in the heart and closing sections.
  - Sources opened in Brave:
    - NIDCD *How Do We Hear?*
    - StatPearls (auditory pathway; autonomic nervous system)
    - Münzel 2014 (Eur Heart J)
    - Basner 2014 (Lancet)
    - Kumar 2012 (J Neurosci, via PMC)
    - Billig 2022 (Prog Neurobiol)

    Details are in `docs/CONTENT_AND_SOURCES.md`.
  - Architecture: `components/story/` (Story + controller) replaces `Chapter01.tsx` and `controller.ts`; `src/data/story.ts` joins the chapters.
- Checked in Brave:
  - every Chapter 02 section on desktop;
  - exploration (heart);
  - mobile 390×844 iframe (body, ear);
  - Chapter 01 hero still intact.

  Frames `15`–`24` are in `docs/milestones/`.
- 71 unit tests (21 new for Chapter 02 environments). Lint, typecheck and production build are clean. Each anatomy cloud builds in 18–114 ms at 30k particles; 120 fps on desktop.

### French translation (2026-12-09)
- Full French version with an FR / EN switch in the top bar. The language is detected from the browser and the choice is remembered.
- All content (levels, statements, thresholds, regimes, sources, interface) is bilingual. French typography rules and number–unit binding are applied automatically. `src/i18n/index.ts`.
- Checked in Brave in both languages (hero, 90 dB, 110 dB). One French label was shortened to fit the readout. New frame `14-french-90db.jpg`.
- 50 unit tests (new translation completeness test). Lint, typecheck and build are clean.
- **Awaiting the user's review of the wording.**

### Session 3 (2026-12-09)
- **Intensity colour** (`src/data/palette.ts`): QUIET, MODERATE, LOUD, VERY LOUD, EXTREME, each a ground plus a deep colour.
  - Boundaries at 35, 65, 85 and 105 dB, with a 5 dB smoothstep blend.
  - It drives `--bg`, `--accent`, the browser theme colour, particles, waveform, a regime label in the readout and coloured bands on the dB scale.
- **Seven new environments** built on a shared kit (`kit.ts`): suburb, restaurant, city street, dense traffic, motorcycle, concert, siren.
- **Engine:** lazy environment building with idle-time prewarming; the `MorphEnvironment` colour field was removed.
- **Timeline:** scroll length is 4550vh. Five new statements (60, 70, 90, 100, 110 dB) with NIDCD and Purdue sources; the last one closes the chapter.
- **Sound levels:** 50 → 110 dB are implemented with ranges and sources. The 50 vs 60–70 dB conversation discrepancy is resolved by framing (suburb at 50, restaurant at 60).
- Every scene was checked in Brave; cameras and densities were tuned for 50, 70, 80, 90 and 110 dB. Milestone frames `08`–`13`.
- 49 unit tests passing. Lint, typecheck and production build are clean.

### Session 2 (2026-12-09)
- **40 dB environment** (`quietHome.ts`): a cut-away living room with
  - sofa under a wide window, armchair, coffee table, cup with steam, arc floor lamp, plant
  - kitchenette with fridge, shelving with books, wall clock, curtains, striped walls, floorboards
  - the city as lit windows, visible only through the glass
- **Timeline:** rescaled for three stages; scroll length is 1400vh. New 40 dB statement citing the WHO night-noise guideline and Purdue's "lowest limit of urban ambient sound".
- **Sources re-checked in Brave:** Purdue's 40 dB row, and the WHO Europe "< 40 dB(A) Lnight" line.
- **Library fixes:**
  - Pendant and table lamps are now outlined shades (new `shadeOutline` sampler); the dense cones used to read as small trees.
  - A second shader calm rect dims particles behind the dB scale and its threshold labels.
- 19 unit tests passing (home added to the invariants; the timeline test now checks the last stage). Lint, typecheck and production build are clean.

### Session 1
- Project foundation (Next.js 16, React 19, TypeScript, Three.js, GSAP ScrollTrigger), fonts and tokens.
- Brave MCP verified. Reference site analysed.
- Particle engine:
  - composition with fixed group budgets
  - geometric samplers
  - Morton correspondence and staggered delays
  - GPU morph shader
  - runtime glyph atlas
- Cabin, forest and library environments.
- Waveform, dB counter, environment panel, dB scale with thresholds, editorial statements with sources.
- Text-first shader veil and HUD band. Portrait recomposition, device tiers, reduced motion, ASCII fallback.
- Docs set and milestone screenshots.

## Known issues and limitations

- **Not tested:** real devices (iOS Safari, Android, touch scrolling). Reduced motion was checked through the `?motion=reduce` switch, not the OS setting.
- **Colour of Chapter 01 titles:** LOUD amber on its ground is about 3.5:1. It is used for large text only.
- **Mobile:** text sits over the scenes in every chapter, as before. On the final screen the revisit card sits just above the waveform readout, with little room on short phones.
- **Mid-morph:** now in streams; the longest flights (body → network) still pass through a loose cloud briefly.
- The WHO 2018 guideline values are not cited: the primary document was not verified.
- The 50 vs 60–70 dB conversation discrepancy is still handled by framing.

## Next steps

0. **User review of chapters 03 and 04:** metaphors, wording, pacing, the finale.
1. Real-device pass (iOS / Android).
2. Portrait composition per stage.
3. Lighthouse audit (contrast of the small grey mono labels in particular).
