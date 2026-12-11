/**
 * Chapter 02 · S04 — The nervous system.
 * Body scale again: brain and spinal cord (central), the two sympathetic
 * chains with their ganglia beside the spine, the vagus nerves descending
 * from the brainstem (parasympathetic), and the peripheral branching to the
 * limbs and around the chest. A faint skin keeps the figure legible.
 * Organisation after StatPearls "Physiology, Autonomic Nervous System":
 * sympathetic neurons arise from T1–L2, parasympathetic from cranial nerves
 * III, VII, IX, X and sacral S2–S4. Proportions are illustrative.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid as ellipsoidCloud } from "@/scenes/particles/samplers";
import { mulberry32 } from "@/utils/random";
import { BODY_ANCHORS, PATH, bodySolids, centralPathways, gangliaPositions, headBrainSolids, peripheralPathways, spineCurve } from "@/scenes/anatomy/body";
import { pathways, smoothCurve, unionSurface, type Pathway } from "@/scenes/anatomy/geometry";
import { REGION } from "@/scenes/anatomy/regions";
import { bands } from "./humanBody";

/** Spinal nerve roots: short pairs leaving the cord at regular levels. */
function roots(): Pathway[] {
  const spine = spineCurve();
  const out: Pathway[] = [];
  for (let i = 2; i < spine.length - 1; i += 1) {
    const p = spine[i];
    for (const k of [-1, 1]) out.push({ id: PATH.cord, from: i / spine.length, span: 0.02, points: [p, [p[0] + 0.24 * k, p[1] - 0.05, p[2] + 0.04]] });
  }
  return out;
}

/** Sacral parasympathetic outflow (S2–S4) toward the pelvic organs. */
function sacral(): Pathway[] {
  return [-1, 1].map((k) => ({ id: PATH.vagusL, from: 0.6, span: 0.4, points: smoothCurve([[0.05 * k, 4.75, -0.3], [0.2 * k, 4.45, -0.1], [0.3 * k, 4.6, 0.25]], 5) }));
}

function nerveParts(seed: number): Part[] {
  const central = centralPathways();
  const peripheral = peripheralPathways(mulberry32(seed + 7));
  const ganglia = gangliaPositions();
  const skin = bodySolids();
  const contour = bands(0.2, 0.2, 0.04);
  return [
    // ── SURROUND: the peripheral network, a faint skin ─────────────────────
    {
      group: "surround",
      weight: 64,
      style: { glyphs: [[G.dot, 0.55], [G.colon, 0.3], [G.dash, 0.15]], size: [0.65, 0.95], region: REGION.peripheral },
      sample: (n, emit, rng) => pathways(n, emit, rng, peripheral, { jitter: 0.01 }),
    },
    {
      group: "surround",
      weight: 36,
      style: { glyphs: [[G.dot, 1]], size: [0.55, 0.8], region: REGION.body },
      sample: (n, emit, rng) => unionSurface(n, emit, rng, skin, { accept: (p) => contour(p[1]) }),
    },

    // ── CORE: central and autonomic ───────────────────────────────────────
    {
      group: "core",
      weight: 22,
      style: { glyphs: [[G.colon, 0.5], [G.plus, 0.2], [G.dot, 0.3]], size: [0.75, 1.0], region: REGION.cns },
      sample: (n, emit, rng) => unionSurface(n, emit, rng, headBrainSolids(), { accept: (p) => bands(0.06, 0.4, 0.25)(p[1] + p[2] * 0.6) }),
    },
    {
      group: "core",
      weight: 20,
      style: { glyphs: [[G.bar, 0.5], [G.colon, 0.5]], size: [0.75, 1.0], region: REGION.cns },
      sample: (n, emit, rng) => {
        const [cord, r] = apportion(n, [3, 1]);
        pathways(cord, emit, rng, [central.cord], { jitter: 0.01 });
        pathways(r, emit, rng, roots(), { jitter: 0.006 });
      },
    },
    {
      group: "core",
      weight: 18,
      style: { glyphs: [[G.colon, 0.6], [G.dot, 0.4]], size: [0.75, 1.0], region: REGION.sympathetic },
      sample: (n, emit, rng) => {
        const [chain, knots] = apportion(n, [2, 1]);
        pathways(chain, emit, rng, central.sympathetic, { jitter: 0.008 });
        for (let i = 0; i < knots; i++) {
          const g = ganglia[i % ganglia.length];
          emit(g[0] + (rng() - 0.5) * 0.05, g[1] + (rng() - 0.5) * 0.05, g[2] + (rng() - 0.5) * 0.04, G.o);
        }
      },
    },
    {
      group: "core",
      weight: 18,
      style: { glyphs: [[G.colon, 0.5], [G.dash, 0.5]], size: [0.75, 1.0], region: REGION.parasympathetic },
      sample: (n, emit, rng) => {
        const [vagus, sac] = apportion(n, [4, 1]);
        pathways(vagus, emit, rng, central.vagus, { jitter: 0.008 });
        pathways(sac, emit, rng, sacral(), { jitter: 0.008 });
      },
    },

    // ── ATMOSPHERE ────────────────────────────────────────────────────────
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.4 },
      sample: (n, emit, rng) => ellipsoidCloud(n, emit, rng, [0, 4.6, -0.5], [5.5, 5.0, 4.0], 0.15),
    },
  ];
}

export const NERVE_ANCHORS: Record<string, Vec3> = {
  ...BODY_ANCHORS,
  sympathetic: [0.22, 6.2, -0.24],
  vagus: [0.2, 7.0, 0.06],
};

export const nervousSystem: EnvironmentDefinition = {
  id: "nervousSystem",
  anchors: NERVE_ANCHORS,
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, nerveParts(seed));
  },
};
