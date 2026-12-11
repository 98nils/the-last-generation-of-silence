/**
 * Chapter 03 — The Mind. Six procedural structures, all conceptual metaphors:
 * none of them is a brain scan or a measurement of neural activity, and the
 * interface says so.
 *
 *   mindNetwork  intro: the body's nerves become an abstract network
 *   mindStress   stress: the network shatters into reactive shards
 *   mindSleep    sleep: slow, stacked waves and an illustrative night of sleep
 *   mindFocus    concentration: a scattered half and an ordered half
 *   mindEmotion  emotion & memory: two clusters joined by many filaments
 *   mindBalance  well-being: a coherent, balanced figure
 *
 * Every structure is centred on MIND_C, like the body, so the camera language
 * of Chapter 02 carries on. Pathway tags (id + fraction) let signals travel;
 * network links carry region 9 so they flicker slowly (illustrative).
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Emit, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { circle, ellipsoid, triangle } from "@/scenes/particles/samplers";
import { mulberry32, gaussian, type Rng } from "@/utils/random";
import { add, cross, norm, scale, sub, len, mix } from "@/scenes/anatomy/geometry";
import { REGION } from "@/scenes/anatomy/regions";

export const MIND_C: Vec3 = [0, 4.6, 0];
const NET = REGION.brain; // links flicker (illustrative)

// ── helpers ────────────────────────────────────────────────────────────────

/** Evenly spread unit directions (Fibonacci sphere). */
export function fibDir(i: number, n: number): Vec3 {
  const y = 1 - ((i + 0.5) / n) * 2;
  const r = Math.sqrt(1 - y * y);
  const a = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}

/** Random nodes inside an ellipsoid, biased towards its shell. */
function nodesIn(rng: Rng, k: number, c: Vec3, r: Vec3, shell = 0.6): Vec3[] {
  const out: Vec3[] = [];
  for (let i = 0; i < k; i++) {
    const d = norm([gaussian(rng), gaussian(rng), gaussian(rng)]);
    const t = rng() < shell ? 0.75 + rng() * 0.25 : Math.cbrt(rng()) * 0.8;
    out.push([c[0] + d[0] * r[0] * t, c[1] + d[1] * r[1] * t, c[2] + d[2] * r[2] * t]);
  }
  return out;
}

/** Each node linked to its k nearest neighbours (no duplicates). */
function knnEdges(nodes: Vec3[], k: number): Array<[number, number]> {
  const seen = new Set<string>();
  const edges: Array<[number, number]> = [];
  nodes.forEach((a, i) => {
    const near = nodes
      .map((b, j) => [len(sub(a, b)), j] as const)
      .filter(([, j]) => j !== i)
      .sort((x, y) => x[0] - y[0])
      .slice(0, k);
    for (const [, j] of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([i, j]);
    }
  });
  return edges;
}

/** Quadratic curve between a and b, bowed by `bend` along a stable normal. */
function curvePoint(a: Vec3, b: Vec3, bend: number, t: number, salt = 0): Vec3 {
  const m = mix(a, b, 0.5);
  const d = sub(b, a);
  const side = norm(cross(d, [Math.sin(salt) * 0.3, 1, Math.cos(salt) * 0.3]));
  const c = add(m, scale(side, bend * len(d)));
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], u * u * a[2] + 2 * u * t * c[2] + t * t * b[2]];
}

/** Points along a set of curved links, each a pathway (signals travel along). */
function sampleLinks(n: number, emit: Emit, rng: Rng, nodes: Vec3[], edges: Array<[number, number]>, firstId: number, bend = 0.12, glyph?: number) {
  const lengths = edges.map(([i, j]) => len(sub(nodes[i], nodes[j])));
  const per = apportion(n, lengths);
  edges.forEach(([i, j], e) => {
    for (let k = 0; k < per[e]; k++) {
      const t = rng();
      const p = curvePoint(nodes[i], nodes[j], bend, t, e * 1.7);
      emit(p[0], p[1], p[2], glyph, firstId + e + Math.min(t, 0.999), NET);
    }
  });
}

/** Small dense knots at nodes. */
function sampleNodes(n: number, emit: Emit, rng: Rng, nodes: Vec3[], r: number) {
  const per = apportion(n, nodes.map(() => 1));
  nodes.forEach((c, i) => ellipsoid(per[i], (x, y, z) => emit(x, y, z, rng() < 0.3 ? G.o : rng() < 0.5 ? G.plus : G.colon), rng, c, [r, r, r], 0.6));
}

/** Concentric measuring rings on the floor — the same plinth as the body. */
function floorRings(n: number, emit: Emit, rng: Rng, radii = [1.6, 2.7, 3.9, 5.3, 6.8], cx = 0, cz = 0) {
  const per = apportion(n, radii);
  radii.forEach((r, i) => circle(per[i], emit, rng, [cx, 0.02, cz], [1, 0, 0], [0, 0, 1], r, i % 2 ? G.dot : G.dash));
}

function dust(n: number, emit: Emit, rng: Rng, r: Vec3 = [9, 4.5, 6]) {
  ellipsoid(n, emit, rng, [MIND_C[0], MIND_C[1], MIND_C[2] - 1], r, 0.1);
}

/** Tilted ring around a centre (orbit). */
function orbit(n: number, emit: Emit, rng: Rng, c: Vec3, r: number, tiltX: number, tiltZ: number, glyph?: number) {
  const U: Vec3 = [Math.cos(tiltZ), Math.sin(tiltZ), 0];
  const V: Vec3 = norm([0, Math.sin(tiltX), Math.cos(tiltX)]);
  circle(n, emit, rng, c, U, V, r, glyph);
}

// ── 0 · network ────────────────────────────────────────────────────────────

function networkParts(seed: number): Part[] {
  const rng = mulberry32(seed + 31);
  const nodes = nodesIn(rng, 88, MIND_C, [4.6, 3.1, 3.0], 0.62);
  const edges = knnEdges(nodes, 3);
  return [
    {
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.75, 1.0] },
      sample: (n, emit, rng) => {
        const [links, knots] = apportion(n, [2.6, 1]);
        sampleLinks(links, emit, rng, nodes, edges, 200, 0.14);
        sampleNodes(knots, emit, rng, nodes, 0.09);
      },
    },
    {
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.75], [G.colon, 0.25]], size: [0.6, 0.9] },
      sample: (n, emit, rng) => {
        const [orbits, rings, halo] = apportion(n, [1.3, 0.8, 1]);
        const tilts: Array<[number, number, number]> = [[0.35, 0.1, 5.6], [-0.5, 0.6, 5.0], [1.1, -0.4, 4.6], [0.15, -1.0, 6.2]];
        const per = apportion(orbits, tilts.map((t) => t[2]));
        tilts.forEach(([a, b, r], i) => orbit(per[i], emit, rng, MIND_C, r, a, b, i % 2 ? G.dot : G.dash));
        floorRings(rings, emit, rng);
        ellipsoid(halo, emit, rng, MIND_C, [5.4, 3.8, 3.8], 0.85);
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.4 },
      sample: (n, emit, rng) => dust(n, emit, rng),
    },
  ];
}

// ── 1 · stress ─────────────────────────────────────────────────────────────

function stressParts(seed: number): Part[] {
  const rng = mulberry32(seed + 47);
  // shards: triangles blown outwards from the centre
  const shards: Array<[Vec3, Vec3, Vec3]> = [];
  for (let i = 0; i < 70; i++) {
    const d = fibDir(i, 70);
    const dist = 1.2 + Math.pow(rng(), 0.7) * 4.6;
    const c: Vec3 = [MIND_C[0] + d[0] * dist * 1.25, MIND_C[1] + d[1] * dist * 0.8, MIND_C[2] + d[2] * dist * 0.75];
    const s = 0.25 + rng() * 0.75 * (1 - dist / 7);
    const u = norm([gaussian(rng), gaussian(rng), gaussian(rng)]);
    const v = norm(cross(u, d));
    shards.push([add(c, scale(u, s)), add(c, scale(v, s * 0.8)), add(c, scale(add(u, v), -s * 0.7))]);
  }
  // jagged spikes from the core
  const spikes: Vec3[][] = [];
  for (let i = 0; i < 26; i++) {
    const d = fibDir(i * 3 + 1, 78);
    const L = 2.2 + rng() * 3.4;
    const pts: Vec3[] = [MIND_C];
    for (let k = 1; k <= 6; k++) {
      const j: Vec3 = [gaussian(rng, 0, 0.18), gaussian(rng, 0, 0.18), gaussian(rng, 0, 0.18)];
      pts.push(add(add(MIND_C, scale(d, (L * k) / 6)), j));
    }
    spikes.push(pts);
  }
  return [
    {
      group: "core",
      weight: 100,
      style: { glyphs: [[G.slash, 0.25], [G.backslash, 0.25], [G.dash, 0.2], [G.colon, 0.3]], size: [0.75, 1.05], flex: 0.6 },
      sample: (n, emit, rng) => {
        const [tri, sp, knot] = apportion(n, [2.2, 1.2, 0.5]);
        const per = apportion(tri, shards.map(() => 1));
        shards.forEach(([a, b, c], i) => triangle(per[i], emit, rng, a, b, c));
        const ps = apportion(sp, spikes.map(() => 1));
        spikes.forEach((pts, s) => {
          for (let k = 0; k < ps[s]; k++) {
            const f = rng() * (pts.length - 1);
            const i = Math.floor(f);
            const p = mix(pts[i], pts[Math.min(i + 1, pts.length - 1)], f - i);
            emit(p[0], p[1], p[2], k % 5 === 0 ? G.star : undefined, 300 + s + Math.min(f / (pts.length - 1), 0.999), NET);
          }
        });
        ellipsoid(knot, emit, rng, MIND_C, [0.9, 0.8, 0.8], 0.3, G.star);
      },
    },
    {
      // broken rings: arcs with gaps, each slightly displaced
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.55], [G.dash, 0.25], [G.colon, 0.2]], size: [0.6, 0.95], flex: 0.5 },
      sample: (n, emit, rng) => {
        const [arcs, floor] = apportion(n, [3, 1]);
        const rings = 9;
        const per = apportion(arcs, Array.from({ length: rings }, (_, i) => 3 + i));
        for (let i = 0; i < rings; i++) {
          const r = 2.2 + i * 0.55;
          const tilt = (i % 3) * 0.5 - 0.4;
          for (let k = 0; k < per[i]; k++) {
            let a = rng() * Math.PI * 2;
            // gaps: drop arcs where a pseudo-random comb is off
            if (Math.sin(a * (3 + (i % 4)) + i * 1.9) < -0.25) a += 0.6;
            const seg = Math.floor(a / 0.7);
            const off = (Math.sin(seg * 12.9 + i * 7.1) * 0.5) * 0.45;
            emit(MIND_C[0] + Math.cos(a) * (r + off) * 1.2, MIND_C[1] + Math.sin(a) * (r + off) * Math.cos(tilt) * 0.75, MIND_C[2] + Math.sin(a) * r * Math.sin(tilt));
          }
        }
        floorRings(floor, emit, rng);
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 0.8], [G.colon, 0.2]], size: [0.5, 0.8], flex: 1.8 },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const d = norm([gaussian(rng), gaussian(rng), gaussian(rng)]);
          const r = 1 + Math.pow(rng(), 0.5) * 8;
          emit(MIND_C[0] + d[0] * r * 1.2, MIND_C[1] + d[1] * r * 0.6, MIND_C[2] + d[2] * r * 0.7);
        }
      },
    },
  ];
}

// ── 2 · sleep ──────────────────────────────────────────────────────────────

/**
 * An illustrative night: sleep depth stepping through cycles (light → deep →
 * REM), with brief noise-induced awakenings. Shape only — no data.
 */
const NIGHT: Array<[number, number]> = (() => {
  // [x, depth 0 = awake … 3 = deep]; REM drawn at depth 0.8
  const steps: Array<[number, number]> = [];
  const cycles = [
    [0, 1, 2, 3, 3, 2, 1, 0.8],
    [1, 2, 3, 2, 1, 0.8],
    [1, 2, 2.6, 2, 0.8, 0],
    [1, 2, 1, 0.8],
    [1, 1.6, 1, 0.8, 0],
  ];
  const flat = cycles.flat();
  flat.forEach((d, i) => steps.push([-7.4 + (i / (flat.length - 1)) * 14.8, d]));
  return steps;
})();
const AWAKE_AT = [6, 15, 25]; // indices where a noise event breaks the night
const SLEEP_TOP = 7.0;

function nightY(depth: number) {
  return SLEEP_TOP - depth * 0.62;
}

function sleepParts(): Part[] {
  return [
    {
      // the night: stepped line with spikes, travelled by a slow signal
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dash, 0.55], [G.dot, 0.45]], size: [0.8, 1.05] },
      sample: (n, emit, rng) => {
        const [line, risers, spikes, waves] = apportion(n, [1.4, 0.5, 0.3, 2.2]);
        const span = NIGHT[NIGHT.length - 1][0] - NIGHT[0][0];
        for (let k = 0; k < line; k++) {
          const i = Math.floor(rng() * (NIGHT.length - 1));
          const x = NIGHT[i][0] + rng() * (NIGHT[i + 1][0] - NIGHT[i][0]);
          emit(x, nightY(NIGHT[i][1]), 1.2, G.dash, 400 + Math.min((x - NIGHT[0][0]) / span, 0.999));
        }
        for (let k = 0; k < risers; k++) {
          const i = 1 + Math.floor(rng() * (NIGHT.length - 1));
          const x = NIGHT[i][0];
          emit(x, nightY(NIGHT[i - 1][1] + (NIGHT[i][1] - NIGHT[i - 1][1]) * rng()), 1.2, G.bar);
        }
        for (let k = 0; k < spikes; k++) {
          const i = AWAKE_AT[k % AWAKE_AT.length];
          const x = NIGHT[i][0] + (rng() - 0.5) * 0.06;
          emit(x, nightY(NIGHT[i][1]) + rng() * (SLEEP_TOP + 0.5 - nightY(NIGHT[i][1])), 1.2, k % 7 === 0 ? G.star : G.bar);
        }
        // slow waves underneath: long, calm, in phase
        const lines = 7;
        const per = apportion(waves, Array.from({ length: lines }, (_, i) => 1 - i * 0.08));
        for (let l = 0; l < lines; l++) {
          for (let k = 0; k < per[l]; k++) {
            const x = (rng() * 2 - 1) * 7.8;
            const env = Math.exp(-Math.pow(x / 8, 2) * 1.2);
            emit(x, 3.1 - l * 0.22 + Math.sin(x * 0.55 + l * 0.12) * 0.55 * env, 0.6 - l * 0.45, G.dot);
          }
        }
      },
    },
    {
      // the horizon: strata of still lines receding
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.8], [G.dash, 0.2]], size: [0.55, 0.85] },
      sample: (n, emit, rng) => {
        const [strata, rings] = apportion(n, [3, 1]);
        const lines = 22;
        const per = apportion(strata, Array.from({ length: lines }, (_, i) => 1 - i / (lines * 1.5)));
        for (let i = 0; i < lines; i++) {
          const z = -1 - i * 0.6;
          for (let k = 0; k < per[i]; k++) {
            const x = (rng() * 2 - 1) * (9 + i * 0.35);
            emit(x, 1.2 + i * 0.05 + Math.sin(x * 0.3 + i * 0.4) * 0.12, z, i % 4 === 0 ? G.dash : G.dot);
          }
        }
        floorRings(rings, emit, rng, [2.4, 4.0, 5.8, 7.8]);
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 0.9], [G.plus, 0.1]], size: [0.45, 0.7], flex: 0.6 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [0, 8.6, -4], [11, 1.6, 4], 0.05),
    },
  ];
}

// ── 3 · concentration ──────────────────────────────────────────────────────

function focusParts(seed: number): Part[] {
  const rng = mulberry32(seed + 59);
  const FOCUS: Vec3 = [1.4, 4.6, 0];
  // distractions: short strokes in every direction on the left
  const bits: Array<[Vec3, Vec3]> = [];
  for (let i = 0; i < 160; i++) {
    const c: Vec3 = [-7 + Math.pow(rng(), 0.8) * 6.2, 1.2 + rng() * 7, -3 + rng() * 5];
    const d = scale(norm([gaussian(rng), gaussian(rng), gaussian(rng)]), 0.18 + rng() * 0.35);
    bits.push([sub(c, d), add(c, d)]);
  }
  return [
    {
      // the focal sphere: latitude and longitude lines, evenly drawn
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dot, 0.5], [G.colon, 0.3], [G.dash, 0.2]], size: [0.75, 1.0] },
      sample: (n, emit, rng) => {
        const [lat, lon, core] = apportion(n, [1.2, 1.2, 0.35]);
        const R = 2.6;
        const lats = 9;
        const pl = apportion(lat, Array.from({ length: lats }, (_, i) => Math.sin(((i + 1) / (lats + 1)) * Math.PI)));
        for (let i = 0; i < lats; i++) {
          const phi = ((i + 1) / (lats + 1)) * Math.PI;
          circle(pl[i], emit, rng, [FOCUS[0], FOCUS[1] + Math.cos(phi) * R, FOCUS[2]], [1, 0, 0], [0, 0, 1], Math.sin(phi) * R, G.dot);
        }
        const lons = 12;
        const pm = apportion(lon, Array.from({ length: lons }, () => 1));
        for (let j = 0; j < lons; j++) {
          const a = (j / lons) * Math.PI;
          for (let k = 0; k < pm[j]; k++) {
            const t = rng() * Math.PI * 2;
            emit(FOCUS[0] + Math.cos(a) * Math.cos(t) * R, FOCUS[1] + Math.sin(t) * R, FOCUS[2] + Math.sin(a) * Math.cos(t) * R, G.colon, 500 + j + ((t / (Math.PI * 2)) % 0.999));
          }
        }
        ellipsoid(core, emit, rng, FOCUS, [0.5, 0.5, 0.5], 0.4, G.plus);
      },
    },
    {
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.7], [G.dash, 0.3]], size: [0.55, 0.9], flex: 0.4 },
      sample: (n, emit, rng) => {
        const [scatter, grid, rings] = apportion(n, [1.5, 1.6, 0.6]);
        // left: scattered strokes (distraction)
        const per = apportion(scatter, bits.map(() => 1));
        bits.forEach(([a, b], i) => {
          for (let k = 0; k < per[i]; k++) {
            const p = mix(a, b, rng());
            emit(p[0], p[1], p[2], rng() < 0.5 ? G.slash : G.backslash);
          }
        });
        // right: a regular field of points, row by row (order)
        const cols = 22;
        const rows = 14;
        for (let k = 0; k < grid; k++) {
          const i = Math.floor(rng() * cols);
          const j = Math.floor(rng() * rows);
          emit(1.4 + (i / (cols - 1)) * 7.2, 1.0 + (j / (rows - 1)) * 7.4, -3.4 + (rng() - 0.5) * 0.04, G.dot);
        }
        floorRings(rings, emit, rng, [1.6, 2.8, 4.1], FOCUS[0], 0);
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.5 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [-3.5, 4.6, -0.5], [5, 4, 4], 0.1),
    },
  ];
}

// ── 4 · emotion & memory ───────────────────────────────────────────────────

function emotionParts(seed: number): Part[] {
  const rng = mulberry32(seed + 71);
  const A: Vec3 = [-2.6, 4.9, -0.2]; // memory
  const B: Vec3 = [2.5, 4.3, 0.3]; // feeling
  const na = nodesIn(rng, 30, A, [1.6, 1.5, 1.4], 0.7);
  const nb = nodesIn(rng, 42, B, [2.1, 1.8, 1.7], 0.5);
  const all = [...na, ...nb];
  const links: Array<[number, number]> = [...knnEdges(na, 2), ...knnEdges(nb, 2).map(([i, j]) => [i + na.length, j + na.length] as [number, number])];
  for (let i = 0; i < 46; i++) links.push([Math.floor(rng() * na.length), na.length + Math.floor(rng() * nb.length)]);
  return [
    {
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.75, 1.0], flex: 0.3 },
      sample: (n, emit, rng) => {
        const [l, k] = apportion(n, [2.6, 1]);
        sampleLinks(l, emit, rng, all, links, 600, 0.22);
        sampleNodes(k, emit, rng, all, 0.12);
      },
    },
    {
      // enveloping field lines between the two clusters
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.8], [G.colon, 0.2]], size: [0.55, 0.85] },
      sample: (n, emit, rng) => {
        const [field, shells, rings] = apportion(n, [2.4, 1, 0.6]);
        const lines = 16;
        const per = apportion(field, Array.from({ length: lines }, () => 1));
        for (let i = 0; i < lines; i++) {
          const a = (i / lines) * Math.PI * 2;
          const bow = 1.4 + (i % 4) * 0.55;
          for (let k = 0; k < per[i]; k++) {
            const t = rng();
            const p = curvePoint(A, B, 0, t);
            const s = Math.sin(t * Math.PI) * bow;
            emit(p[0], p[1] + Math.cos(a) * s, p[2] + Math.sin(a) * s * 0.9, G.dot);
          }
        }
        const [sa, sb] = apportion(shells, [1, 1.4]);
        ellipsoid(sa, emit, rng, A, [2.0, 1.9, 1.8], 0.9);
        ellipsoid(sb, emit, rng, B, [2.6, 2.3, 2.1], 0.9);
        floorRings(rings, emit, rng);
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.2 },
      sample: (n, emit, rng) => dust(n, emit, rng, [8, 4, 5]),
    },
  ];
}

// ── 5 · balance ────────────────────────────────────────────────────────────

function balanceParts(): Part[] {
  return [
    {
      // a calm gyroscope: three rings of rings around an even shell
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dot, 0.6], [G.dash, 0.2], [G.colon, 0.2]], size: [0.75, 1.0] },
      sample: (n, emit, rng) => {
        const [shell, rings] = apportion(n, [1.2, 2]);
        for (let i = 0; i < shell; i++) {
          const d = fibDir(i, shell);
          emit(MIND_C[0] + d[0] * 1.9, MIND_C[1] + d[1] * 1.9, MIND_C[2] + d[2] * 1.9, G.dot);
        }
        const set: Array<[number, number, number]> = [];
        for (const r of [2.9, 3.3, 3.7]) for (const [a, b] of [[0, 0], [Math.PI / 2, 0], [Math.PI / 2, Math.PI / 2]]) set.push([r, a, b]);
        const per = apportion(rings, set.map(([r]) => r));
        set.forEach(([r, a, b], i) => orbit(per[i], (x, y, z, g) => emit(x, y, z, g, 700 + i + Math.min(((Math.atan2(y - MIND_C[1], x - MIND_C[0]) / (Math.PI * 2)) % 1 + 1) % 1, 0.999)), rng, MIND_C, r, a, b, i % 3 === 0 ? G.dash : G.dot));
      },
    },
    {
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.85], [G.dash, 0.15]], size: [0.55, 0.85] },
      sample: (n, emit, rng) => {
        const [lattice, rings] = apportion(n, [2, 1]);
        // a large, even lattice shell
        for (let i = 0; i < lattice; i++) {
          const d = fibDir(i, lattice);
          emit(MIND_C[0] + d[0] * 6.2, MIND_C[1] + d[1] * 4.2, MIND_C[2] + d[2] * 4.6, G.dot);
        }
        floorRings(rings, emit, rng, [1.4, 2.8, 4.2, 5.6, 7.0]);
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.45, 0.7], flex: 0.8 },
      sample: (n, emit, rng) => dust(n, emit, rng, [7.5, 4, 5]),
    },
  ];
}

const env = (id: string, parts: (seed: number) => Part[]): EnvironmentDefinition => ({
  id,
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, parts(seed));
  },
});

export const mindNetwork = env("mindNetwork", networkParts);
export const mindStress = env("mindStress", stressParts);
export const mindSleep = env("mindSleep", () => sleepParts());
export const mindFocus = env("mindFocus", focusParts);
export const mindEmotion = env("mindEmotion", emotionParts);
export const mindBalance = env("mindBalance", () => balanceParts());
