/**
 * Chapter 02 · S02 — The brain.
 * Two hemispheres drawn by their folds (isolines of a smooth noise field read
 * as gyri and sulci), cerebellum, brainstem. Inside: thalamus, amygdala and
 * hippocampus, the ascending auditory pathway (cochlear nucleus → superior
 * olive → inferior colliculus → medial geniculate body → auditory cortex),
 * and a restrained network of links.
 *
 * The network is an ILLUSTRATION of connectivity: its slow flicker and the
 * signals on it do not depict measured neural activity.
 * Pathway after StatPearls "Neuroanatomy, Auditory Pathway"; limbic links
 * after Kumar et al. 2012 (amygdala ↔ auditory cortex).
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid as ellipsoidCloud } from "@/scenes/particles/samplers";
import { mulberry32, type Rng } from "@/utils/random";
import { add, capsule, ellipsoid, fbm, len, mix, pathways, smoothCurve, sub, tube, unionSurface, type Pathway, type Solid } from "@/scenes/anatomy/geometry";
import { REGION } from "@/scenes/anatomy/regions";

const Y0 = 4.4;

export const BRAIN_ANCHORS = {
  auditoryCortex: [2.35, Y0 + 0.1, 0.4] as Vec3,
  thalamus: [0, Y0 + 0.1, -0.3] as Vec3,
  limbic: [1.55, Y0 - 0.85, 0.7] as Vec3,
  prefrontal: [0.9, Y0 + 0.7, 3.0] as Vec3,
};

/** Cortex lobes per hemisphere: index 0 frontal, 1 parietal, 2 occipital, 3 temporal. */
function lobes(k: -1 | 1): Solid[] {
  // one smooth cerebral volume per hemisphere, plus the temporal lobe below
  return [
    ellipsoid([1.48 * k, Y0 + 0.55, 0.35], [1.42, 1.78, 2.75], [0.08, 0, 0], 0),
    ellipsoid([1.45 * k, Y0 + 0.75, -1.1], [1.4, 1.6, 2.3], [-0.12, 0, 0], 1),
    ellipsoid([1.3 * k, Y0 + 0.05, -2.35], [1.2, 1.3, 1.35], [0, 0, 0], 2),
    ellipsoid([1.85 * k, Y0 - 0.75, 0.55], [0.98, 0.9, 1.95], [-0.12, 0, 0.1 * k], 3),
  ];
}
const CORTEX = [...lobes(-1), ...lobes(1)];

function cortexRegion(p: Vec3, solid: number): number {
  const lobe = CORTEX[solid].tag;
  if (lobe === 3 && p[1] > Y0 - 0.55) return REGION.auditoryCortex; // superior temporal gyrus
  if (lobe === 0 && p[2] > 1.9) return REGION.attention; // prefrontal
  return REGION.brain;
}

/** Gyri: keep points near isolines of a smooth 3D noise. */
function gyri(p: Vec3): number {
  const n = fbm([p[0] * 0.75 + 11, p[1] * 0.75, p[2] * 0.75], 3);
  const f = Math.abs(((n * 5.5) % 1 + 1) % 1 - 0.5) * 2;
  return f > 0.72 ? 1 : 0.05;
}

// ── interior structures ─────────────────────────────────────────────────
const side = (k: number, p: Vec3): Vec3 => [p[0] * k, p[1], p[2]];
const CN: Vec3 = [0.55, Y0 - 1.55, -0.95]; // cochlear nucleus
const SO: Vec3 = [0.38, Y0 - 1.4, -0.75]; // superior olive
const IC: Vec3 = [0.36, Y0 - 0.65, -1.2]; // inferior colliculus
const MGN: Vec3 = [0.7, Y0 - 0.15, -0.75]; // medial geniculate body
const A1: Vec3 = [1.95, Y0 - 0.2, 0.35]; // primary auditory cortex (Heschl's gyrus)
const AMY: Vec3 = [1.5, Y0 - 1.05, 1.05];

function auditoryPathways(): Pathway[] {
  const out: Pathway[] = [];
  for (const k of [-1, 1]) {
    const S = (p: Vec3) => side(k, p);
    // nerve stub → CN → SO (both sides) → IC → MGN → A1
    out.push({
      id: k < 0 ? 20 : 21,
      region: REGION.auditoryCortex,
      points: smoothCurve([S([1.6, Y0 - 2.1, -0.4]), S(CN), S(SO), [0, Y0 - 1.45, -0.72], S([-0.2, Y0 - 1.3, -0.8]), S(IC), S(MGN), S([1.3, Y0 - 0.1, -0.05]), S(A1)], 6),
    });
    // MGN → amygdala and A1 ↔ amygdala (Kumar et al. 2012)
    out.push({ id: k < 0 ? 22 : 23, region: REGION.limbic, points: smoothCurve([S(MGN), S([1.0, Y0 - 0.6, 0.2]), S(AMY)], 6) });
    out.push({ id: k < 0 ? 24 : 25, region: REGION.limbic, points: smoothCurve([S(A1), S([1.85, Y0 - 0.75, 0.75]), S(AMY)], 6) });
    // thalamus → prefrontal (context, attention)
    out.push({ id: k < 0 ? 26 : 27, region: REGION.attention, points: smoothCurve([S([0.4, Y0 + 0.1, -0.1]), S([0.7, Y0 + 0.6, 1.2]), S([0.9, Y0 + 0.7, 2.8])], 6) });
  }
  return out;
}

function limbicSolids(): Solid[] {
  const out: Solid[] = [];
  for (const k of [-1, 1]) {
    out.push(ellipsoid(side(k, AMY), [0.24, 0.22, 0.26]));
    out.push(...tube([side(k, [1.55, Y0 - 0.95, 0.85]), side(k, [1.6, Y0 - 0.85, 0.0]), side(k, [1.4, Y0 - 0.5, -0.9]), side(k, [1.05, Y0 - 0.05, -1.5])], 0.17, 0.11, 3));
  }
  return out;
}

const thalamusSolids = (): Solid[] => [-1, 1].map((k) => ellipsoid([0.42 * k, Y0 + 0.1, -0.3], [0.4, 0.32, 0.58]));

// ── network ─────────────────────────────────────────────────────────────
function insideCortex(p: Vec3, margin: number) {
  return CORTEX.some((s) => s.sdf(p) < -margin);
}
function regionAt(p: Vec3): number {
  if (p[2] > 2.0) return REGION.attention;
  if (p[1] < Y0 - 0.3 && Math.abs(p[0]) > 1.3) return REGION.auditoryCortex;
  return REGION.brain;
}
function network(rng: Rng): { edges: Pathway[]; nodes: Vec3[] } {
  const nodes: Vec3[] = [];
  let guard = 0;
  while (nodes.length < 72 && guard++ < 20000) {
    const p: Vec3 = [(rng() * 2 - 1) * 3.1, Y0 - 1.6 + rng() * 3.8, (rng() * 2 - 1) * 3.6];
    if (!insideCortex(p, 0.32)) continue;
    if (nodes.some((q) => len(sub(p, q)) < 0.75)) continue;
    nodes.push(p);
  }
  const edges: Pathway[] = [];
  let id = 100;
  const seen = new Set<string>();
  nodes.forEach((p, i) => {
    const near = nodes
      .map((q, j) => [len(sub(p, q)), j] as const)
      .filter(([d, j]) => j !== i && d < 2.1)
      .sort((a, b) => a[0] - b[0])
      .slice(0, 3);
    for (const [, j] of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const m = mix(p, nodes[j], 0.5);
      const bow = add(m, [(rng() - 0.5) * 0.3, 0.15 + rng() * 0.2, (rng() - 0.5) * 0.3]);
      edges.push({ id: id++, points: smoothCurve([p, bow, nodes[j]], 6), region: regionAt(m) });
    }
  });
  // a few long links across the corpus callosum
  for (let c = 0; c < 6; c++) {
    const z = -1.4 + c * 0.65;
    edges.push({ id: id++, region: REGION.brain, points: smoothCurve([[-1.3, Y0 + 0.75, z], [0, Y0 + 1.15, z + 0.1], [1.3, Y0 + 0.75, z]], 6) });
  }
  return { edges, nodes };
}

function brainParts(seed: number): Part[] {
  const net = network(mulberry32(seed + 3));
  const cerebellum = [-1, 1].map((k) => ellipsoid([1.0 * k, Y0 - 1.45, -2.35], [1.15, 0.78, 1.05], [0.25, 0, 0]));
  const stem = [ellipsoid([0, Y0 - 1.45, -0.75], [0.66, 0.58, 0.6]), capsule([0, Y0 - 1.0, -0.8], [0, Y0 - 3.6, -1.35], 0.5, 0.36)];
  return [
    // ── SURROUND: cortex folds, cerebellum, brainstem ─────────────────────
    {
      group: "surround",
      weight: 82,
      style: { glyphs: [[G.dot, 0.45], [G.colon, 0.35], [G.dash, 0.2]], size: [0.8, 1.1], region: REGION.brain },
      sample: (n, emit, rng) => unionSurface(n, emit, rng, CORTEX, { accept: (p) => gyri(p), region: cortexRegion, margin: 0.02 }),
    },
    {
      group: "surround",
      weight: 14,
      style: { glyphs: [[G.dash, 0.6], [G.dot, 0.4]], size: [0.65, 0.9], region: REGION.brain },
      sample: (n, emit, rng) => unionSurface(n, emit, rng, cerebellum, { accept: (p) => (Math.abs(((p[1] * 7.5) % 1 + 1) % 1 - 0.5) < 0.14 ? 1 : 0.08) }),
    },
    {
      group: "surround",
      weight: 10,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.65, 0.9], region: REGION.brain },
      sample: (n, emit, rng) => unionSurface(n, emit, rng, stem, { accept: (p) => (Math.abs(((p[1] * 6) % 1 + 1) % 1 - 0.5) < 0.18 ? 1 : 0.2) }),
    },

    // ── CORE: what happens inside ─────────────────────────────────────────
    {
      group: "core",
      weight: 34,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.65, 0.9], region: REGION.brain },
      sample: (n, emit, rng) => pathways(n, emit, rng, net.edges, { jitter: 0.008, region: (p) => p.region }),
    },
    {
      group: "core",
      weight: 7,
      style: { glyphs: [[G.o, 0.6], [G.plus, 0.4]], size: [0.8, 1.05], region: REGION.brain },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const p = net.nodes[i % net.nodes.length];
          emit(p[0] + (rng() - 0.5) * 0.06, p[1] + (rng() - 0.5) * 0.06, p[2] + (rng() - 0.5) * 0.06, undefined, undefined, regionAt(p));
        }
      },
    },
    {
      group: "core",
      weight: 24,
      style: { glyphs: [[G.colon, 0.5], [G.dash, 0.3], [G.plus, 0.2]], size: [0.75, 1.0], region: REGION.auditoryCortex },
      sample: (n, emit, rng) => pathways(n, emit, rng, auditoryPathways(), { jitter: 0.012, region: (p) => p.region }),
    },
    {
      group: "core",
      weight: 10,
      style: { glyphs: [[G.plus, 0.4], [G.colon, 0.6]], size: [0.75, 1.0], region: REGION.attention },
      sample: (n, emit, rng) => unionSurface(n, emit, rng, thalamusSolids()),
    },
    {
      group: "core",
      weight: 12,
      style: { glyphs: [[G.o, 0.3], [G.colon, 0.7]], size: [0.75, 1.0], region: REGION.limbic },
      sample: (n, emit, rng) => unionSurface(n, emit, rng, limbicSolids(), { margin: 0.005 }),
    },
    {
      // relay nuclei as small knots on the pathway
      group: "core",
      weight: 5,
      style: { glyphs: [[G.o, 1]], size: [0.85, 1.1], region: REGION.auditoryCortex },
      sample: (n, emit, rng) => {
        const knots = [CN, SO, IC, MGN, A1].flatMap((p) => [p, side(-1, p)]);
        for (let i = 0; i < n; i++) {
          const p = knots[i % knots.length];
          emit(p[0] + (rng() - 0.5) * 0.12, p[1] + (rng() - 0.5) * 0.12, p[2] + (rng() - 0.5) * 0.12);
        }
      },
    },

    // ── ATMOSPHERE ────────────────────────────────────────────────────────
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.4 },
      sample: (n, emit, rng) => {
        const [shell, dust] = apportion(n, [1, 2]);
        ellipsoidCloud(shell, emit, rng, [0, Y0, -0.3], [4.2, 3.4, 4.6], 0.9);
        ellipsoidCloud(dust, emit, rng, [0, Y0, -0.5], [7, 4.5, 6], 0.1);
      },
    },
  ];
}

export const brain: EnvironmentDefinition = {
  id: "brain",
  anchors: BRAIN_ANCHORS,
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, brainParts(seed));
  },
};

