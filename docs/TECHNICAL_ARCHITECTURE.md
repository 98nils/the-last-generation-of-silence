# Technical architecture

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Three.js 0.187, GSAP 3.15 (ScrollTrigger), Vitest.

### Why not React Three Fiber and Drei (for now)

The scene is a single `THREE.Points` plus a waveform, driven 100% by one scroll value. A ~200-line imperative `SilenceStage` is simpler, has zero reconciliation cost per frame, and keeps the engine framework-agnostic and reusable in any chapter. R3F can be introduced later if chapters need declarative scene graphs.

## Data flow

```
scroll ──ScrollTrigger──► progress (ref, raw)
                              │  damp (λ=5.5; instant under reduced motion)
                              ▼
               sampleTimeline(STORY_KEYFRAMES, p) ──► StageState { stage, camera, dB, wind, scatter,
                                                      tone, ink, wave, pulse, signal, focus,
                                                      fragment, order… }
                              │  + exploration override (Chapter 02 markers)
                              │
          ┌───────────────────┼────────────────────────────┐
          ▼                   ▼                            ▼
  SilenceStage.update   DOM writes (controller.ts)   veil rect ← active text block
  (uniforms, camera)    dB counter, panel swap,
          │             scale --db, fades
          ▼
  render(): main pass (full viewport) + waveform pass (scissor into DOM slot rect)
```

- React renders static markup once (`components/story/Story.tsx`). `components/story/controller.ts` collects `[data-node]` elements and runs the loop. React state only changes once (render mode: webgl or fallback).

## Particle morph engine (`src/scenes/particles`)

### Environments as data

`composeEnvironment(rng, count, parts)` builds a `PointCloud` of **exactly** `count` particles:
- `positions` (xyz), `glyphs` (atlas index), `sizes`, `flex` (wind response), `groups`
- Three **morph groups** with fixed budgets: `core` 30%, `surround` 62%, `atmosphere` 8%. Parts share their group's budget by weight, using largest-remainder apportionment.
- Samplers (`samplers.ts`) are drawing primitives: lines, polylines, box edges, quads with row quantisation (courses, shelves) and carve-outs (doors, windows), triangles, cones with rim bias (conifer tiers), ellipsoids, cylinders, ground discs, arches, circles and outlined lamp shades (`shadeOutline`: dense cones read as conifers, so furniture uses outlines).
- Everything is seeded with mulberry32, so it's deterministic.

### Correspondence (`src/scenes/transitions/correspondence.ts`)

Within each group, particles are sorted along a 3D Morton curve in the group's normalised bounding box (y most significant). Index *i* in environment A is paired with index *i* in environment B. The result is:
- **Semantic:** forest → shelves, books and floor; cabin → table, window and lamps; smoke and air → dust in the light shaft. Library → home: hall and shelves → walls, floor, shelving and the city seen through the window; table, chairs and lamps → sofa, armchair, coffee table and floor lamp; dust → evening light and the steam of a cup.
- **City through the window:** skyline points are kept only where the line of sight from `HOME_VIEW` (the 40 dB camera, exported from `quietHome.ts` and used by the keyframes) crosses the window opening, so the city never shows through the walls.
- **Spatial:** high stays high, left stays left (approximately), so paths are short and legible.
- **Chainable:** the same rule applies to any sequence A → B → C… with one consistent particle identity.

`computeDelays` gives each particle a start delay. The surround leaves first, from the outside in. The core follows, roof before walls. The atmosphere drifts throughout.

### GPU animation (`shaders.ts`)

Attributes: `position` (A), `aPosB`, `aGlyph` (glyphA, glyphB, sizeA, sizeB), `aMotion` (flexA, flexB, seed, delay).

The vertex shader:
- Computes local progress `t = clamp((uProgress − delay·(1−span)) / span)` and eases it with smootherstep.
- Adds a flight arc: lift plus 3D simplex-noise offset, both proportional to `sin(π·e)` and the distance travelled.
- Collapses the glyph to `.` while in flight, then switches to B's glyph.
- Applies idle and wind motion scaled by `flex × uWind × height`.
- Uses softened perspective size attenuation, `pow(10/depth, 0.72)`.
- Fades alpha with distance (`uFade`) and near the camera, under the text **veil** rect, under a second **calm** rect (the dB scale and its threshold labels, measured as the union of the scale's descendant boxes on resize), and in the bottom HUD band.

The fragment shader samples the glyph atlas cell (3×3, rendered at runtime in IBM Plex Mono and centred on each glyph's ink box) and blends a deeper tone for near particles.

`ParticleMorphSystem.setStage(s)`: `floor(s)` selects the pair and the fraction is `uProgress`. A/B buffers are re-uploaded only when the pair changes.

## Waveform (`src/scenes/waveform/WaveformSystem.ts`)

- 220 × 6 particles (desktop) in receding ribbons, displaced in the vertex shader.
- Intensity is `dB/120`. It controls amplitude (`0.035 + 0.965·I^1.25`), the number of harmonics, noise and transient spikes.
- Glyphs encode local displacement (`. : + *`).
- It's rendered in the same WebGL context, scissored into the bounding rect of the DOM `waveSlot` element, and reuses the same atlas and fragment shader.
- It's labelled in the UI as a visual metaphor, not an acoustic recording.

## Performance

| Tier | Particles | Waveform columns | Max DPR | Trigger |
|---|---|---|---|---|
| high | 30,000 | 220 | 2 | default |
| mid | 22,000 | 170 | 1.75 | width < 1100 or ≤ 4 cores |
| low | 14,000 | 120 | 1.5 | width < 700, or coarse pointer with ≤ 4 cores |

- Override with `?particles=N`.
- Measured at 120 fps (the display cap) with 30k particles, DPR 2, 1800×989, Brave on Apple Silicon.
- `depthTest`/`depthWrite` are off for particles (additive-free alpha blending), so there's no sorting.
- Environments are built **lazily**: `ParticleMorphSystem.getCloud(i)` composes a cloud on first use, and `prewarm(i)` builds neighbours (i+2, i−1, i+3) in `requestIdleCallback` so the next pair is ready before the scroll reaches it. Ten 30k-point environments never sit in memory at boot. A Web Worker is still an option if a low-end device stutters on a build.
- No per-frame allocations in the loop. `sampleTimeline` writes into a reused object.

## Intensity palette (`src/data/palette.ts`)

- `REGIMES` holds the five validated light/dark pairs and their start dB. `paletteAt(dB)` returns the blended pair (smoothstep over ±`BLEND` = 5 dB at each boundary).
- Each frame, `controller.writePalette(dB)` (skipped when the dB value hasn't changed) sets `--bg` and `--accent` on `<html>`, updates `meta[name=theme-color]`, writes the regime label and calls `stage.setPalette(light, dark)`.
- `ParticleMorphSystem.setPalette` sets `uColorDeep` = dark and `uColor` = dark lerped 14% toward light; the fragment shader mixes them by depth. The waveform copies the same uniforms.
- The dB scale draws one 3px band per regime in its dark colour.

## Environment kit (`src/scenes/environments/kit.ts`)

Segment builders shared by the 40–110 dB scenes: `placer`/`transform` (position and yaw), `boxSegs`, `ringSegs`, `wheelSegs`, chairs, tables, cars, trucks, buses, lamp posts, traffic lights, facades with shopfronts and lit windows, round trees, conifers and dashed road marks. Each environment file composes these into the three morph groups.

## Timeline authoring

`src/data/chapter01.ts` writes keyframes as *beats in vh* (morph length, hold length per level) and normalises them by `SCROLL_LENGTH_VH` (4550). From 50 dB on, each level gets a 260vh morph and a 170vh hold; the last one holds 140vh longer so the chapter can close. Statements open and close around each level with `around(dB)`.

## Languages (`src/i18n/index.ts`)

- English and French. Every string is a `Localized` (`{ en, fr }`). Interface strings live in `UI`; content strings live next to their data (levels, statements, regimes, thresholds, sources).
- `t(value, locale)` applies French typography (no-break space before `:`, narrow no-break space before `; ! ?`) and binds numbers to their units in both languages.
- `localeStore` is read with `useSyncExternalStore`. The server and the first hydration render English; on the client the stored choice (`localStorage["silence-locale"]`), then the browser language, decide. `LanguageToggle` (top bar, FR / EN) writes the store.
- React re-renders the static text when the language changes (never per frame). The controller reads the locale through a ref each frame. On a change it rewrites its own nodes (panel, readout label, regime) and calls `layout()` again, because the dB-scale labels change width and the shader's calm rect depends on them.
- `<html lang>` and `document.title` follow the language. The server metadata stays English.

## Fallbacks and accessibility

- **No WebGL, or context lost:** `AsciiFallback` rasterises the same cabin `PointCloud` on the CPU into a `<pre>` (nearest particle per character cell). The composition stays recognisable.
- **Reduced motion:** no idle noise, no pointer parallax, no smoothing lag, waveform slowed, CSS transitions minimised.
- All text is real DOM (statements, panel with `aria-live="polite"`). The canvas is `aria-hidden`.

## Responsive strategy

- The composition is authored for landscape. `SilenceStage` computes `landscape = smoothstep(0.7, 1.25, aspect)`. On portrait it centres the object (scaling the target's x offset), pulls the camera back (up to 1.8×) and lifts the image above the HUD with `setViewOffset`.
- The HUD stacks on narrow screens. The dB scale hides below 1000px. The text veil is gentler below 700px.

## Testing

`tests/engine.test.ts` checks:
- apportionment and exact counts
- group budgets and determinism per environment
- group alignment across environments
- delay bounds
- timeline ordering and monotonic dB
- that keyframes reference only implemented levels
- that the fallback rasteriser output is non-empty

## Chapter 02 — anatomy layer

- **One track, one engine.** `src/data/story.ts` appends Chapter 02 after Chapter 01: environments 10–16 (`signalField`, `humanBody`, `ear`, `brain`, `heart`, `nervousSystem`, `humanBodyOutro`), keyframes, statements and panel steps normalised to one progress. The siren's particles reorganise into the wave field, then the body: no cross-fade anywhere.
- **Geometry** (`src/scenes/anatomy/geometry.ts`): solids (tapered capsules, rotated ellipsoids, tube chains) with signed distances; `unionSurface` samples only the outer surface of a union (points inside another solid are rejected), so a shoulder flows into an arm. Pathways are polylines (Catmull–Rom) sampled with a path tag. A small value-noise `fbm` draws brain gyri as isolines; contour bands (`bands()`) give the body and heart their sculptural rings.
- **Tags.** `PointCloud.regions` (Float32, ids in `regions.ts`) and `PointCloud.paths` (id + fraction). `permute` carries them through the Morton ordering; the morph uploads them as `aTag = (regionA, regionB, pathA, pathB)`.
- **Shader** (`MORPH_VERTEX`):
  - focus: `uFocusA/B` id ranges with strengths `uFocusAmt` and cross-fade `uFocusMix` — highlighted particles grow and darken, the rest dim by up to 68 %;
  - heart: `beat()` (shared GLSL with the waveform) expands regions 10–11 around `uHeart` (the `heart` anchor of the current stage), bounded to a 6-unit radius; the conduction pathway fires once per beat;
  - signals: a Gaussian pulse travels along each path id (`uSignal`), enlarging particles and switching them to `*`; the ear's single pathway runs from the incoming wavefronts to the auditory nerve;
  - brain network edges (regions 6–9 with a path) flicker slowly with noise — labelled illustrative.
- **Waveform:** `uPulse` + `uBeatTime` swell the existing ribbon with the same beat; `StageState.wave` drives its intensity (Chapter 01: dB/120).
- **Markers & exploration** (`components/chapters/chapter-02/`): `SilenceStage.projectAnchor()` projects environment anchors to CSS px each frame; buttons are positioned with `transform`. Selecting one opens an overlay and blends the camera, focus and pulse/signal toward that system (damped); scrolling, Escape or "Back to the body" releases it. Hover/focus previews the highlight. All handlers are native listeners in the controller.
- **Cost:** each anatomy cloud builds in 18–114 ms at 30 000 particles (Brave, M-series Mac), lazily and during idle time; 120 fps sustained on desktop.

## Chapters 03–04 and the shared chapter model (2026-12-10)

- **`src/data/narrative.ts`** defines `NarrativeChapter` (environments, beats in vh, title card, statements, panel steps with evidence and sources, section names, end note). Chapters 02, 03 and 04 export one each; `story.ts` places them after Chapter 01, offsets their stages, converts vh to progress (`chAt(n, vh)`) and exposes `CHAPTER_STARTS`, `CHAPTER_ENTRY` (navigation targets), `STORY_TITLES`, `STORY_N_STATEMENTS`, `STORY_STEPS[n]`, `STORY_LEVEL_AT` (dB-scale buttons) and `FINALE_WINDOW`.
- **Controller:** `chapterAt(p)` sets `html[data-chapter]` (1–4); CSS shows `.only-chN` / hides `.not-ch1`. Panel steps, the section counter and its total follow the chapter. `html[data-finale]` hides the step panel under the final screen. Buttons with `data-node="chapterLink"` / `"levelLink"` call `scrollToProgress`.
- **Palette:** `paletteAt(dB, out, ink)` returns `{ light, dark, soft }` blended toward `NEUTRAL` by `StageState.ink` (lerped with the morph). The controller writes `--bg`, `--accent`, `--accent-soft` and passes the soft colour to the waveform's far strands.
- **Morph shader:** `uClock` is an ambient clock accumulated on the CPU (`dt × (1 − 0.6·order)`), so slowing never jumps phase. `uOrder` damps idle motion. `uFragment` moves spatial cells (`floor(p·0.75)`) as shards with snapping offsets and small noise.
- **Waveform:** `uFragment` displaces and swells segments; `uOrder` blends toward one slow clean sine and compresses the layers; `uPointer` (u, strength) adds a damped ripple under the cursor or finger (`SilenceStage.pokeWave`, off under reduced motion). A `ResizeObserver` on the panel keeps the waveform slot rect current on narrow screens.
- **Environments:** `mind.ts` (network, stress, sleep, focus, emotion, balance) and `solution.ts` (ordered field, protection, acoustic room, quiet city, finale). Same count and group budgets as every other scene; tested in `tests/story.test.ts`.
- **Morph flight (2026-12-10):** the bend noise is sampled at `position × 0.11` with only a small per-particle offset, so neighbours travel together as streams; bend amplitude is capped at 16 units of distance; `uSpan` is 0.34.
- **Testing switches:** `?motion=reduce` and `?render=ascii` (`src/utils/device.ts`).
