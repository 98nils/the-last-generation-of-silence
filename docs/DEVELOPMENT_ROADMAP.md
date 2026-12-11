# Development roadmap

Each phase is validated before the next one starts. ✅ done · 🟡 partly done / needs validation · ⬜ not started

## Phase 1: Foundation ✅
- ✅ Environment inspected; Brave MCP verified (Brave profile "Claude Design Studio", `navigator.brave` present)
- ✅ Reference site analysed (see `ART_DIRECTION.md`)
- ✅ Next.js 16 + TypeScript project at `~/Desktop/SILENCE`
- ✅ Fonts (Space Grotesk, Inter, IBM Plex Mono), global tokens, documentation set

## Phase 2: Generative 3D prototype ✅ (awaiting art-direction feedback)
- ✅ GPU particle system (Points + ShaderMaterial + runtime glyph atlas)
- ✅ Cabin in a forest: log courses, carved door and windows, log ends, gables, shingle roof, chimney and smoke, wood pile, conifers, ground, path, air
- ✅ Depth: perspective attenuation, tonal depth, distance fade
- ✅ Organic motion: breathing, wind on foliage, drifting air
- ✅ Performance: 30k particles at 120 fps (desktop)

## Phase 3: Particle transformation ✅ (awaiting feedback)
- ✅ Reusable morph engine: groups, Morton correspondence, per-particle delays, smootherstep, noise-bent flight arcs, glyph collapse in flight
- ✅ Library target state: bookcases with procedurally filled shelves, arched window, reading table, chairs, lamps, pendants, beams, rug, dust in the light
- ✅ Cabin → library driven by scroll
- 🟡 Refinement: tune flight choreography after user review (e.g. a slower "lift-off" for the roof, more coherent swirls)

## Phase 4: Waveform ✅
- ✅ Persistent 3D particle waveform (6 ribbons), intensity-driven
- ✅ dB counter, environment label, index (01 / 11), "visual metaphor" annotation
- 🟡 Possible: glyph density legend, subtle reaction to transitions

## Phase 5: Chapter 01 experience 🟡
- ✅ Hero, editorial statements, environment panel, dB scale with health thresholds, progress hairline
- ✅ Text-first veil (particles recede behind active typography and the HUD)
- 🟡 Content review of the statements (tone, length)
- ✅ 40 dB quiet city home: third chained stage (library → home), statement with WHO night-noise guideline
- ✅ Environments 50 → 110 dB: suburb, restaurant, city street, dense traffic, motorcycle, concert, siren (2026-12-09, awaiting review)
- ✅ Intensity colour: five validated regimes tint the page, particles, waveform and scale

## Phase 6: Responsive and optimisation 🟡
- ✅ Device tiers and particle budgets; portrait recomposition (centred object, camera pull-back, view offset)
- ✅ Reduced-motion behaviour; WebGL / context-loss ASCII fallback
- 🟡 Mobile: tested in a 390×844 iframe only. Needs a real device (iOS Safari URL-bar resize, touch scroll smoothness, thermal behaviour)
- ✅ Lazy environment building with idle-time prewarming (Web Worker only if a device stutters)
- ⬜ Lighthouse / accessibility pass

## Phase 7: Chapter 02 — The Human Body 🟡 (2026-12-10, awaiting review)
- ✅ Anatomy geometry toolkit, region and pathway tags in the engine, focus / pulse / signal shader layer
- ✅ Seven environments: wave field, body, ear, brain, heart, nervous system, closing body
- ✅ Narrative (intro, S01–S04, conclusion, Chapter 03 teaser), panel steps with sources and evidence status, EN/FR
- ✅ Markers with exploration overlay, waveform heart rhythm
- 🟡 Review of colour mapping, wording and pacing; portrait composition per organ

## Phase 8: The complete experience ✅ (2026-12-10, awaiting review)
- ✅ Neutral ink identity for chapters 02–04; soft accents for Chapter 01
- ✅ Chapter 01: public transport (85 dB), SPL / loudness / pitch distinction, interactive dB scale
- ✅ Chapter 03 — The Mind: six metaphor structures, stress / sleep / concentration / emotions / well-being, sourced steps
- ✅ Chapter 04 — The Solution: protection, acoustic design, quiet city, finale and revisit screen
- ✅ One waveform with per-chapter behaviour (intensity, pulse, fragmentation, order) and pointer ripple
- ✅ Chapter navigation 01–04
- ✅ Reduced-motion check (`?motion=reduce`), morph streams, heading hierarchy
- 🟡 Real devices, Lighthouse

## Next milestone proposal

1. ✅ User approved chapters 03 and 04 and the finale (2026-12-10).
2. Real-device testing.
3. Portrait composition per stage.
4. Accessibility / Lighthouse audit.
