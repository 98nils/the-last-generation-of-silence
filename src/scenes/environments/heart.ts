/**
 * Chapter 02 · S03 — The heart.
 * A sculptural heart drawn as contour rings across its long axis: ventricles
 * (apex toward the body's left, forward and down), atria, aorta and its arch
 * branches, pulmonary trunk, venae cavae. On the surface, the coronary
 * arteries; inside, the conduction pathway (sinoatrial node → atrioventricular
 * node → bundle branches); above, autonomic nerves reaching the heart
 * (sympathetic cardiac nerves and vagal branches).
 *
 * The rhythmic expansion in the shader is a visual metaphor shared with the
 * waveform — not a cardiac measurement.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid as ellipsoidCloud } from "@/scenes/particles/samplers";
import { mulberry32 } from "@/utils/random";
import { dot, ellipsoid, ellipsoidPoint, norm, pathways, polarDir, scale, smoothCurve, sub, tube, unionSurface, type Pathway, type Solid } from "@/scenes/anatomy/geometry";
import { PATH } from "@/scenes/anatomy/body";
import { REGION } from "@/scenes/anatomy/regions";

const Y0 = 4.2;
const V_C: Vec3 = [0.35, Y0 - 0.1, 0.3];
const V_R: Vec3 = [1.5, 2.15, 1.42];
const V_ROT: Vec3 = [-0.35, 0.2, 0.55];
/** Long axis (base → apex) in world space. */
const AXIS = norm(sub(ellipsoidPoint(V_C, V_R, V_ROT, [0, -1, 0]), ellipsoidPoint(V_C, V_R, V_ROT, [0, 1, 0])));

export const HEART_ANCHORS = {
  heart: V_C,
  aorta: [0.3, Y0 + 3.2, -0.3] as Vec3,
  nerves: [-0.4, Y0 + 3.6, -0.6] as Vec3,
};

function myocardium(): Solid[] {
  return [
    ellipsoid(V_C, V_R, V_ROT, 0),
    ellipsoid([0.95, Y0 - 1.3, 0.75], [0.85, 1.05, 0.8], V_ROT, 0), // apex taper
    ellipsoid([-0.55, Y0 + 0.1, 0.85], [1.05, 1.55, 0.85], [-0.3, 0.3, 0.35], 0), // right ventricle, front
    ellipsoid([-1.05, Y0 + 1.25, 0.05], [0.95, 0.9, 0.88], [0, 0, 0], 1), // right atrium
    ellipsoid([0.65, Y0 + 1.45, -0.85], [1.05, 0.72, 0.82], [0, 0, 0.2], 1), // left atrium
  ];
}

function vessels(): Solid[] {
  return [
    // aorta: up from the left ventricle, arching back and to the left, then down
    ...tube([[0.15, Y0 + 1.2, 0.25], [0.05, Y0 + 2.6, 0.35], [0.45, Y0 + 3.35, -0.2], [1.05, Y0 + 3.2, -1.0], [1.2, Y0 + 2.1, -1.35], [1.2, Y0 - 0.8, -1.45]], 0.46, 0.4, 3, 2),
    // arch branches
    ...tube([[0.3, Y0 + 3.3, -0.05], [0.2, Y0 + 4.4, 0.0]], 0.2, 0.17, 2, 2),
    ...tube([[0.65, Y0 + 3.45, -0.45], [0.7, Y0 + 4.5, -0.4]], 0.17, 0.14, 2, 2),
    ...tube([[1.0, Y0 + 3.35, -0.85], [1.25, Y0 + 4.35, -0.9]], 0.18, 0.15, 2, 2),
    // pulmonary trunk from the right ventricle, splitting left and right
    ...tube([[-0.05, Y0 + 1.2, 1.1], [0.55, Y0 + 2.35, 0.75], [1.3, Y0 + 2.55, 0.0], [2.2, Y0 + 2.35, -0.3]], 0.42, 0.28, 3, 2),
    ...tube([[0.55, Y0 + 2.35, 0.75], [-0.4, Y0 + 2.4, -0.4], [-1.6, Y0 + 2.2, -0.7]], 0.32, 0.26, 3, 2),
    // venae cavae
    ...tube([[-1.15, Y0 + 1.8, 0.0], [-1.2, Y0 + 4.3, -0.1]], 0.34, 0.32, 2, 2),
    ...tube([[-1.05, Y0 + 0.7, -0.35], [-1.0, Y0 - 2.4, -0.45]], 0.36, 0.33, 2, 2),
  ];
}

/** Coronary arteries: curves drawn on the ventricle surface (lifted 3%). */
function coronaries(): Pathway[] {
  const on = (phi: number, alpha: number) => {
    const p = ellipsoidPoint(V_C, V_R, V_ROT, polarDir(phi, alpha));
    return [V_C[0] + (p[0] - V_C[0]) * 1.03, V_C[1] + (p[1] - V_C[1]) * 1.03, V_C[2] + (p[2] - V_C[2]) * 1.03] as Vec3;
  };
  const curve = (f: (t: number) => [number, number], steps = 24) => Array.from({ length: steps + 1 }, (_, i) => on(...f(i / steps)));
  return [
    { id: 0, points: curve((t) => [0.45 + t * 2.5, 0.35 - t * 0.25]), weight: 1.4 }, // anterior descending
    { id: 0, points: curve((t) => [0.5 + t * 0.15, 0.35 + t * 2.2]) }, // circumflex
    { id: 0, points: curve((t) => [0.55 + t * 0.2, -0.3 - t * 2.4]) }, // right coronary
    { id: 0, points: curve((t) => [1.0 + t * 0.9, 0.3 + t * 0.9]), weight: 0.6 }, // diagonal
    { id: 0, points: curve((t) => [1.6 + t * 0.8, 0.25 + t * 0.7]), weight: 0.5 },
    { id: 0, points: curve((t) => [0.9 + t * 1.6, 2.4 + t * 0.4]), weight: 0.6 }, // marginal
    { id: 0, points: curve((t) => [0.9 + t * 1.5, -2.2 - t * 0.5]), weight: 0.6 },
  ];
}

/** Conduction pathway: SA node → AV node → bundle → left and right branches → apex. */
function conduction(): Pathway[] {
  const sa: Vec3 = [-1.15, Y0 + 1.95, 0.2];
  const av: Vec3 = [-0.25, Y0 + 0.75, 0.05];
  const his: Vec3 = [0.0, Y0 + 0.3, 0.2];
  const apex = ellipsoidPoint(V_C, scale(V_R, 0.8), V_ROT, [0, -1, 0]);
  return [
    { id: 30, from: 0, span: 0.4, points: smoothCurve([sa, [-0.9, Y0 + 1.3, 0.15], av, his], 6) },
    { id: 30, from: 0.4, span: 0.6, points: smoothCurve([his, [0.35, Y0 - 0.6, 0.45], apex], 6) },
    { id: 30, from: 0.4, span: 0.6, points: smoothCurve([his, [-0.15, Y0 - 0.5, 0.7], [0.4, Y0 - 1.6, 0.8], apex], 6) },
  ];
}

/** Autonomic nerves arriving at the heart from above. */
function cardiacNerves(): Pathway[] {
  const out: Pathway[] = [];
  for (const k of [-1, 1]) {
    // vagal branches (parasympathetic): down beside the great vessels to the atria
    out.push({ id: k < 0 ? PATH.vagusL : PATH.vagusR, region: REGION.parasympathetic, points: smoothCurve([[0.9 * k - 0.3, Y0 + 5.2, -0.2], [0.7 * k - 0.3, Y0 + 3.6, 0.1], [0.4 * k - 0.4, Y0 + 2.2, 0.2], [-0.6 + 0.4 * k, Y0 + 1.4, 0.4]], 6) });
    // sympathetic cardiac nerves: from the chain behind, toward the base
    out.push({ id: k < 0 ? PATH.sympatheticL : PATH.sympatheticR, region: REGION.sympathetic, points: smoothCurve([[1.4 * k, Y0 + 5.0, -2.0], [1.1 * k, Y0 + 3.5, -1.6], [0.6 * k, Y0 + 2.0, -0.9], [0.2 * k, Y0 + 1.0, -0.4]], 6) });
  }
  return out;
}

function heartParts(): Part[] {
  const muscle = myocardium();
  const vs = vessels();
  const all = [...muscle, ...vs];
  const ring = (p: Vec3) => {
    const s = dot(sub(p, V_C), AXIS);
    return Math.abs(((s / 0.17) % 1 + 1) % 1 - 0.5) < 0.17 ? 1 : 0.1;
  };
  return [
    // ── SURROUND: the muscle and the great vessels ─────────────────────────
    {
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.55], [G.colon, 0.3], [G.dash, 0.15]], size: [0.75, 1.05], region: REGION.heart },
      sample: (n, emit, rng) =>
        unionSurface(n, emit, rng, all, {
          accept: (p, k) => (k < muscle.length ? ring(p) : Math.abs(((p[1] / 0.2) % 1 + 1) % 1 - 0.5) < 0.2 ? 1 : 0.18),
          region: (_, k) => (k < muscle.length ? REGION.heart : REGION.vessels),
        }),
    },

    // ── CORE ──────────────────────────────────────────────────────────────
    {
      group: "core",
      weight: 34,
      // tagged as heart muscle so they beat with the surface they lie on
      style: { glyphs: [[G.colon, 0.6], [G.dash, 0.4]], size: [0.75, 1.0], region: REGION.heart },
      sample: (n, emit, rng) => pathways(n, emit, rng, coronaries(), { jitter: 0.02 }),
    },
    {
      group: "core",
      weight: 18,
      style: { glyphs: [[G.plus, 0.5], [G.colon, 0.5]], size: [0.75, 1.0], region: REGION.heart },
      sample: (n, emit, rng) => pathways(n, emit, rng, conduction(), { jitter: 0.02, glyph: (u) => (u < 0.05 ? G.o : undefined) }),
    },
    {
      // inner chambers, faint
      group: "core",
      weight: 24,
      style: { glyphs: [[G.dot, 1]], size: [0.6, 0.85], region: REGION.heart },
      sample: (n, emit, rng) =>
        unionSurface(n, emit, rng, [ellipsoid([0.55, Y0 - 0.3, 0.1], [0.75, 1.45, 0.7], V_ROT), ellipsoid([-0.45, Y0, 0.75], [0.6, 1.1, 0.45], [-0.3, 0.3, 0.35])], {
          accept: (p) => ring(p),
        }),
    },
    {
      group: "core",
      weight: 24,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.65, 0.9], region: REGION.sympathetic },
      sample: (n, emit, rng) => pathways(n, emit, rng, cardiacNerves(), { jitter: 0.012, region: (p) => p.region }),
    },

    // ── ATMOSPHERE ────────────────────────────────────────────────────────
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.3 },
      sample: (n, emit, rng) => {
        const [rings, dust] = apportion(n, [1, 1.4]);
        // rhythm rings around the heart, in the frontal plane (metaphor)
        for (let i = 0; i < rings; i++) {
          const r = [3.6, 4.4, 5.3][i % 3];
          const a = rng() * Math.PI * 2;
          emit(V_C[0] + Math.cos(a) * r, V_C[1] + 0.6 + Math.sin(a) * r, V_C[2] - 0.6, G.dot);
        }
        ellipsoidCloud(dust, emit, rng, [0, Y0 + 1, -0.5], [7, 5, 5], 0.1);
      },
    },
  ];
}

export const heart: EnvironmentDefinition = {
  id: "heart",
  anchors: HEART_ANCHORS,
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, heartParts());
  },
};
