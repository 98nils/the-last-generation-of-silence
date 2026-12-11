/**
 * Chapter 02 · The human body.
 * A neutral standing figure drawn as horizontal contour lines (like a
 * topographic survey of the skin), with the four listening systems faintly
 * visible inside: ear, brain, heart and vessels, nervous system.
 * The same builder makes the closing figure, where the systems stay brighter.
 */
import type { EnvironmentDefinition } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid as ellipsoidCloud } from "@/scenes/particles/samplers";
import { mulberry32 } from "@/utils/random";
import { BODY_ANCHORS, bodySolids, centralPathways, chestHeartSolids, gangliaPositions, headBrainSolids, peripheralPathways } from "@/scenes/anatomy/body";
import { ellipsoid, pathways, smoothCurve, unionSurface, type Pathway } from "@/scenes/anatomy/geometry";
import { REGION } from "@/scenes/anatomy/regions";

/** Contour bands: keeps points near evenly spaced horizontal levels. */
export const bands = (step: number, keep: number, floor: number) => (y: number) => {
  const f = Math.abs(((y / step) % 1 + 1) % 1 - 0.5) * 2; // 1 on a band, 0 between
  return f > 1 - keep ? 1 : floor;
};

/** Main arteries, as pathways (aorta and its large branches). */
function arteries(): Pathway[] {
  const [hx, hy, hz] = BODY_ANCHORS.heart;
  const arch = smoothCurve([[hx, hy + 0.2, hz], [hx - 0.05, hy + 0.75, hz], [hx + 0.15, hy + 0.95, hz - 0.2], [0.12, hy + 0.5, -0.32], [0.08, 4.7, -0.26]], 6);
  const out: Pathway[] = [{ points: arch, id: 0 }];
  for (const k of [-1, 1] as const) {
    out.push({ points: smoothCurve([[0.1 * k, hy + 0.95, -0.05], [0.16 * k, 7.6, 0.02], [0.22 * k, 8.1, 0.05]], 5), id: 0, weight: 0.6 }); // carotid
    out.push({ points: smoothCurve([[0.25 * k, hy + 0.9, -0.1], [0.9 * k, 7.0, -0.04], [1.4 * k, 5.6, 0.04], [1.72 * k, 4.3, 0.14]], 5), id: 0, weight: 0.5 }); // subclavian → arm
    out.push({ points: smoothCurve([[0.08, 4.75, -0.22], [0.4 * k, 4.3, 0.0], [0.55 * k, 2.5, 0.06], [0.58 * k, 0.5, -0.02]], 5), id: 0, weight: 0.6 }); // iliac → leg
  }
  return out;
}

function bodyParts(seed: number, systems: number): Part[] {
  const skin = bodySolids();
  const contour = bands(0.13, 0.32, 0.12);
  const central = centralPathways();
  const nerveRng = mulberry32(seed + 7);
  const peripheral = peripheralPathways(nerveRng);
  const ganglia = gangliaPositions();

  return [
    // ── SURROUND: the skin, then the plinth it stands on ──────────────────
    {
      group: "surround",
      weight: 88,
      style: { glyphs: [[G.dot, 0.5], [G.colon, 0.3], [G.dash, 0.2]], size: [0.75, 1.0], region: REGION.body },
      sample: (n, emit, rng) =>
        unionSurface(n, emit, rng, skin, {
          accept: (p) => contour(p[1]),
          glyph: (p) => (contour(p[1]) === 1 ? (rng() < 0.55 ? G.dash : G.dot) : G.dot),
        }),
    },
    {
      // measuring rings on the floor: a scientific plinth, not a landscape
      group: "surround",
      weight: 12,
      style: { glyphs: [[G.dot, 1]], size: [0.6, 0.85] },
      sample: (n, emit, rng) => {
        const radii = [1.4, 2.2, 3.1, 4.1];
        const per = apportion(n, radii);
        radii.forEach((r, i) => {
          for (let k = 0; k < per[i]; k++) {
            const a = rng() * Math.PI * 2;
            emit(Math.cos(a) * r, 0, Math.sin(a) * r * 0.92, i === 0 && k % 9 === 0 ? G.plus : G.dot);
          }
        });
      },
    },

    // ── CORE: the listening systems inside ────────────────────────────────
    {
      group: "core",
      weight: 34 + systems * 6,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.7, 0.95], region: REGION.peripheral },
      sample: (n, emit, rng) => {
        const [cord, chains, vagus, periph, gang] = apportion(n, [10, 4, 4, 30, 2]);
        pathways(cord, emit, rng, [central.cord], { jitter: 0.008, region: () => REGION.cns });
        pathways(chains, emit, rng, central.sympathetic, { jitter: 0.006, region: () => REGION.sympathetic });
        pathways(vagus, emit, rng, central.vagus, { jitter: 0.006, region: () => REGION.parasympathetic });
        pathways(periph, emit, rng, peripheral, { jitter: 0.008 });
        for (let i = 0; i < gang; i++) {
          const g = ganglia[i % ganglia.length];
          emit(g[0] + (rng() - 0.5) * 0.04, g[1] + (rng() - 0.5) * 0.04, g[2], G.o, undefined, REGION.sympathetic);
        }
      },
    },
    {
      group: "core",
      weight: 8,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.6, 0.85], region: REGION.brain },
      sample: (n, emit, rng) => unionSurface(n, emit, rng, headBrainSolids(), { accept: (p) => bands(0.07, 0.4, 0.08)(p[1] + p[2] * 0.6) }),
    },
    {
      group: "core",
      weight: 3,
      style: { glyphs: [[G.colon, 0.7], [G.dot, 0.3]], size: [0.6, 0.85], region: REGION.pinna },
      sample: (n, emit, rng) =>
        unionSurface(n, emit, rng, [-1, 1].map((k) => ellipsoid([BODY_ANCHORS.ear[0] * k + 0.04 * k, BODY_ANCHORS.ear[1], BODY_ANCHORS.ear[2]], [0.04, 0.15, 0.09]))),
    },
    {
      group: "core",
      weight: 10,
      style: { glyphs: [[G.plus, 0.4], [G.colon, 0.4], [G.o, 0.2]], size: [0.75, 1.0], region: REGION.heart },
      sample: (n, emit, rng) => unionSurface(n, emit, rng, chestHeartSolids()),
    },
    {
      group: "core",
      weight: 14,
      style: { glyphs: [[G.dot, 0.7], [G.colon, 0.3]], size: [0.65, 0.9], region: REGION.vessels },
      sample: (n, emit, rng) => pathways(n, emit, rng, arteries(), { jitter: 0.012 }),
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

const makeBody = (id: string, systems: number): EnvironmentDefinition => ({
  id,
  anchors: BODY_ANCHORS,
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, bodyParts(seed, systems));
  },
});

/** Chapter 02 opening figure. */
export const humanBody = makeBody("humanBody", 0);
/** Chapter 02 closing figure: the systems stay a little more present. */
export const humanBodyOutro = makeBody("humanBodyOutro", 3);
