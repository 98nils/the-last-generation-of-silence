# Art direction

## Reference study: degreesofconsequence.com

Inspected in Brave (profile "Claude Design Studio") on 2026-12-09. We use it as a quality and interaction reference, not as a template.

| Observed | What we take | What we do differently |
|---|---|---|
| Scroll as a scrubber: a fixed "instrument" viewport where 14.6k px of scroll maps to 147 years | One master progress drives everything; the page is a stage, not a stack of sections | Our progress moves through *places*, and the object itself transforms (particles), not just a value |
| Extreme typographic contrast: about 170px wide display numerals against 9–12px uppercase mono labels | Huge display type (Space Grotesk), tiny precise mono annotations (Plex Mono) | Light ground and dark ink; display type is the chapter title, numbers live in the readout |
| Monochrome per state: the whole page tints with the data (blue → green → red) | The whole page tints with the sound regime | Five validated regimes, each a pale ground plus a deep particle colour; the ink (`#42413C`) never changes, so the typography stays stable |
| Data shown with its source on screen (`SOURCE — NASA GISTEMP v4`) | Every claim carries its source inline | Ranges are shown, not just point values ("typical range ≈ 30–40 dB(A)") |
| Stepped full-series bar chart along the bottom with a playhead; corner brackets framing the readout | Persistent bottom instruments | Our bottom-left is a 3D particle waveform and our right edge a vertical 0–120 dB scale with health thresholds |
| A single central object (an ice photograph) shrinks as the value rises | One central object whose form encodes the data | Ours is generative and spatial (ASCII particles in 3D), never photographic |
| One breakpoint (600px) and `prefers-reduced-motion` support | — | We recompose for portrait (centred object, pulled-back camera, stacked HUD), not only shrink |

## Identity

SILENCE should read as a scientific instrument that happens to be beautiful. It's precise, quiet and spatial. Its graphic vocabulary is typography, particles, measurements and thin rules. Nothing is decorative unless it carries information.

### Typography

| Role | Face | Spec |
|---|---|---|
| Chapter title | Bitcount Prop Single 300 | Ch. 01 `clamp(50px, 9.6vw, 184px)`, Ch. 02 `clamp(40px, 5.6vw, 104px)`, line-height 0.9, uppercase |
| Statements | Mona Sans 500 | `clamp(30px, 3.6vw, 56px)`, line-height 0.98, tracking −0.035em, sentence case |
| dB counter | Mona Sans 500 | `clamp(48px, 5.4vw, 84px)` (proportional figures: Mona Sans' tabular zero is slashed) |
| Body | Mona Sans 400 | 16px / 1.55 (statements), 13.5px (panel) |
| Labels and data | IBM Plex Mono 500 | 10.5px, tracking 0.08em, uppercase. Units keep their case (`dB(A)`) |
| Annotations | IBM Plex Mono 500 | 9–9.5px, sentence case, 60% ink |

### Composition

- A 4-corner editorial frame: wordmark and chapter (top-left), measurement convention (top-right), waveform readout (bottom-left), environment annotation (bottom-right).
- The text column sits left. The generative object lives centre-right and behind it.
- A shader **veil** dims particles behind whichever text block is active, and a soft band calms particles behind the bottom HUD. Text always wins.
- Hairlines only (1px, ink at 12–35%). No boxes, no cards, no shadows. Text blocks on the left carry light corner ticks (`.frame-corners`). The bottom-right panel, the exploration overlay and the marker labels sit on a discreet blurred ground (validated exception).
- Page ground: soft cloud grain and a fine 5px dot grid, tinted by the regime accent (after degreesofconsequence.com).

### The ASCII particle language

The glyphs are `. : + * o - | / \`. Each one has a role:

| Glyph | Use |
|---|---|
| `-` | Horizontal structure: log courses, shelves, floorboards, table tops |
| `\|` | Verticals: book spines, posts, table legs, trunks |
| `/` `\` | Roof slopes and rakes |
| `o` | Round ends: log ends, firewood, lamp shades |
| `*` `+` | Foliage, joints, frames |
| `.` `:` | Ground, air, dust, smoke, glass |

- Near particles are rendered a touch deeper in tone, far ones in the pure chapter colour. This gives depth without shading.
- While travelling between environments, every particle collapses to `.`. The object *dissolves into its own medium* and re-crystallises. That's the signature of the transformation.

## Colour

Validated by the user on 2026-12-09. Colour is driven by the dB value, not by the environment.

| Regime | From | Ground (`--bg`) | Particles, waveform, accent (`--accent`) | Chapter 01 levels |
|---|---|---|---|---|
| Quiet | 0 dB | `#E6EFF7` | `#345A7A` | 10, 20, 30 |
| Moderate | 35 dB | `#E8EFE9` | `#4D7157` | 40, 50, 60 |
| Loud | 65 dB | `#FFF2CF` | `#A87916` | 70, 80 |
| Very loud | 85 dB | `#F9E6D8` | `#A85D37` | 90, 100 |
| Extreme | 105 dB | `#F3E1E5` | `#99495D` | 110 |

- Text ink stays `#42413C` in every regime.
- Boundaries are anchored to the health thresholds shown on screen: WHO 30–35 dB(A) (rest), NIDCD 70 dBA (unlikely to harm) and 85 dBA (risk with time), and ~110 dB (pain threshold, Purdue). They sit between the narrative levels, so every resting level shows a pure pair.
- Across a boundary the pair blends with a smoothstep over ±5 dB (`BLEND` in `src/data/palette.ts`), so the page tints *while* the particles reorganise, never as a cut.
- Particles: far points use the dark colour lightened 14% toward the ground, near points the pure dark colour.
- The regime is named in the readout (`■ LOUD`) and drawn as coloured bands on the dB scale.

## Motion principles

- Scroll is the only clock for narrative change. Idle motion is ambient and very small: breathing, wind in foliage, drifting dust.
- Rigid structures (walls, shelves) barely move. Foliage and air respond to wind, and wind rises with dB (20 dB = leaves in wind).
- Each keyframe is a resting composition. Segments ease in and out, and the morph itself is linear in scroll, with easing applied per particle in the shader.
- `prefers-reduced-motion`: idle motion and parallax are off, the waveform slows, scroll still scrubs the transformation (it's user-driven).

## Milestone screenshots

See `docs/milestones/`: hero, 20 dB forest, the morph midway, 30 dB library, mobile and tablet, 40 dB home, and one frame per regime from 50 to 110 dB (`08`–`13`).

## Chapter 02 — The Human Body

- **From the world into the body.** The siren dissolves into a field of waves (the instrument's language at scene scale), then a standing figure emerges from it. Each system is then explored as its own sculpture: ear, brain, heart, nervous system; the chapter returns to the whole figure and to the waveform.
- **Drawing style:** surfaces are drawn by contour rings (body, heart), isolines (brain gyri, cerebellar folia) and pathways (nerves, vessels, cochlea). Abstract and scientific: no face, no clothing, no realistic render.
- **Interaction:** the active region darkens and grows, the rest steps back; signals travel as `*` along pathways; the heart and the waveform share one illustrative rhythm. Optional markers (`+` and a mono label) on the figure open an exploration overlay.
- **Colour:** neutral ink identity since 2026-12-10 (see below). Frames `15`–`24` in `docs/milestones/`.

## Chapters 02–04: the neutral ink identity (user decision, 2026-12-10)

- Chapter 01 keeps the five sound palettes. From Chapter 02 on, the page blends (with the morph, never as a cut) to a neutral ground `#EEEDE8` and ink particles `#42413C` (`NEUTRAL` in `palette.ts`, driven by `StageState.ink`).
- **Text colour:** large titles (hero, chapter titles, statement headings, the big counter, the finale) take the regime's dark colour (ink in chapters 02–04). Body text and small labels stay ink for contrast.
- **Soft accents** (secondary waveform strands, dB-scale bands): QUIET `#A9C6DF`, MODERATE `#B2C9B7`, LOUD `#E8C66E`, VERY LOUD `#E3AA84`, EXTREME `#D9A0AC`; neutral `#B9B7AE`.

## Chapter 03 — The Mind

- **From anatomy to abstraction.** The body's nerves become a network of nodes and links; every following structure is a metaphor, said so on screen.
- **Stress:** triangle shards, jagged spikes, broken rings; the shader's fragmentation (`uFragment`) snaps spatial cells apart and makes them shiver; the waveform breaks into displaced segments.
- **Sleep:** an illustrative stepped night (hypnogram) with three awakenings, slow waves and horizon strata; everything slows (`uOrder` damps idle motion and slows the ambient clock).
- **Concentration:** scattered strokes on the left, a focal sphere, a regular grid on the right; fragment and order alternate.
- **Emotions:** two clusters joined by many links and field lines; signals travel between them.
- **Well-being:** a balanced Fibonacci shell, orthogonal rings, a lattice; order rises.

## Chapter 04 — The Solution

- **Ordered and stable.** Lattices, rulings and rings; order rises to 1 by the end; the waveform becomes one slow clean line.
- **Scenes:** a lattice; a figure inside a protective shell, with wavefronts stopping at its surface; an acoustic room (absorbers, diffuser, ceiling baffles, a double wall with insulation, rays that thin out after each reflection); a quiet street (low-rise facades, tram, cycle lane, planted buffer, park); the finale wave with four small echoes of the chapters (cabin, figure, network, lattice).
- **Final screen:** the headline in the title face, the message, and a card in the panel's place to revisit each chapter. Frames `25`–`37` in `docs/milestones/`.
