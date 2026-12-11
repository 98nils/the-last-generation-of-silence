/**
 * Chapter 04 — The Solution. The visual language turns ordered and stable.
 *
 *   orderedField   intro: the mind's figures settle into a regular lattice
 *   protection     individual protection: a figure inside a protective shell;
 *                  incoming wavefronts stop at its surface
 *   acousticRoom   environmental design: absorbers, a diffuser, ceiling
 *                  baffles, a double wall; sound rays fade with each reflection
 *   quietCity      collective solutions: low-rise streets, a tram, a cycle
 *                  lane, a park and a planted buffer
 *   finale         conclusion: one calm wave, with small echoes of the four
 *                  chapters on the horizon
 *
 * Illustrations of principles, not acoustic simulations.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Emit, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { circle, ellipsoid, polyline, quad } from "@/scenes/particles/samplers";
import { mulberry32, type Rng } from "@/utils/random";
import { bodySolids } from "@/scenes/anatomy/body";
import { unionSurface, mix, add, sub, scale, len, norm } from "@/scenes/anatomy/geometry";
import { bands } from "./humanBody";
import { boxSegs, busSegs, chairSegs, dashes, facadeSegs, placer, ringSegs, sampleRoundTree, tableSegs, transform, type Segment } from "./kit";
import { fibDir } from "./mind";

const C: Vec3 = [0, 4.6, 0];

function floorRings(n: number, emit: Emit, rng: Rng, radii = [1.8, 3.2, 4.8, 6.6], cx = 0, cz = 0) {
  const per = apportion(n, radii);
  radii.forEach((r, i) => circle(per[i], emit, rng, [cx, 0.02, cz], [1, 0, 0], [0, 0, 1], r, i % 2 ? G.dot : G.dash));
}

const env = (id: string, parts: (seed: number) => Part[]): EnvironmentDefinition => ({
  id,
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, parts(seed));
  },
});

// ── 0 · ordered field ──────────────────────────────────────────────────────

function fieldParts(): Part[] {
  const S = 0.62;
  const N = 9;
  return [
    {
      // a regular lattice: every particle on a node or a line
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dot, 0.55], [G.plus, 0.2], [G.colon, 0.25]], size: [0.75, 1.0] },
      sample: (n, emit, rng) => {
        const [nodes, lines] = apportion(n, [1, 1.4]);
        const half = ((N - 1) * S) / 2;
        for (let k = 0; k < nodes; k++) {
          const i = Math.floor(rng() * N);
          const j = Math.floor(rng() * N);
          const l = Math.floor(rng() * N);
          emit(C[0] - half + i * S, C[1] - half + j * S, C[2] - half + l * S, (i + j + l) % 4 === 0 ? G.plus : G.dot);
        }
        for (let k = 0; k < lines; k++) {
          const axis = Math.floor(rng() * 3);
          const a = Math.floor(rng() * N);
          const b = Math.floor(rng() * N);
          const t = rng() * (N - 1) * S;
          const p: Vec3 = axis === 0 ? [t - half, a * S - half, b * S - half] : axis === 1 ? [a * S - half, t - half, b * S - half] : [a * S - half, b * S - half, t - half];
          emit(C[0] + p[0], C[1] + p[1], C[2] + p[2], axis === 1 ? G.colon : G.dot, 800 + axis * 100 + a * 9 + b + Math.min(t / ((N - 1) * S), 0.999));
        }
      },
    },
    {
      // the floor grid, evenly ruled
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.8], [G.dash, 0.2]], size: [0.55, 0.85] },
      sample: (n, emit, rng) => {
        const [grid, rings] = apportion(n, [3, 1]);
        for (let k = 0; k < grid; k++) {
          const along = rng() * 18 - 9;
          const line = Math.round((rng() * 18 - 9) / 1.0) * 1.0;
          if (rng() < 0.5) emit(along, 0.02, line * 0.75 - 1, G.dash);
          else emit(line, 0.02, along * 0.75 - 1, G.dot);
        }
        floorRings(rings, emit, rng);
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.45, 0.7], flex: 0.6 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [0, 4.6, -1], [9, 4.5, 6], 0.1),
    },
  ];
}

// ── 1 · protection ─────────────────────────────────────────────────────────

const SHELL_R: Vec3 = [3.4, 10.4, 3.4];
const shellDist = (p: Vec3) => len([p[0] / SHELL_R[0], p[1] / SHELL_R[1], p[2] / SHELL_R[2]]);

function protectionParts(): Part[] {
  const skin = bodySolids();
  const contour = bands(0.16, 0.3, 0.1);
  return [
    {
      // the figure, at rest inside its shell
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dot, 0.5], [G.colon, 0.3], [G.dash, 0.2]], size: [0.75, 1.0] },
      sample: (n, emit, rng) =>
        unionSurface(n, emit, rng, skin, {
          accept: (p) => contour(p[1]),
          glyph: (p) => (contour(p[1]) === 1 ? (rng() < 0.5 ? G.dash : G.dot) : G.dot),
        }),
    },
    {
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.25], [G.dash, 0.15]], size: [0.6, 0.9] },
      sample: (n, emit, rng) => {
        const [meridians, parallels, waves, rings] = apportion(n, [1.1, 0.9, 1.6, 0.5]);
        // the shell: meridians and parallels of an upper half-ellipsoid
        const M = 14;
        const pm = apportion(meridians, Array.from({ length: M }, () => 1));
        for (let m = 0; m < M; m++) {
          const a = (m / M) * Math.PI * 2;
          for (let k = 0; k < pm[m]; k++) {
            const t = rng() * Math.PI * 0.5;
            emit(Math.cos(a) * Math.cos(t) * SHELL_R[0], Math.sin(t) * SHELL_R[1], Math.sin(a) * Math.cos(t) * SHELL_R[2], G.colon, 900 + m + Math.min(1 - t / (Math.PI * 0.5), 0.999));
          }
        }
        const P = 9;
        const pp = apportion(parallels, Array.from({ length: P }, (_, i) => Math.cos((i / P) * Math.PI * 0.5)));
        for (let i = 0; i < P; i++) {
          const t = (i / P) * Math.PI * 0.5;
          circle(pp[i], emit, rng, [0, Math.sin(t) * SHELL_R[1], 0], [1, 0, 0], [0, 0, 1], Math.cos(t) * SHELL_R[0], G.dash);
        }
        // incoming wavefronts from the left: arcs that stop at the shell
        const src: Vec3 = [-16, 5, -2];
        const fronts = 9;
        const pw = apportion(waves, Array.from({ length: fronts }, (_, i) => 6 + i));
        for (let f = 0; f < fronts; f++) {
          const r = 5 + f * 1.25;
          let written = 0;
          for (let guard = 0; written < pw[f] && guard < pw[f] * 30; guard++) {
            const a = (rng() - 0.5) * 1.3;
            const b = (rng() - 0.5) * 1.0;
            const d = norm([Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]);
            const p = add(src, scale(d, r));
            if (p[1] < 0.1 || shellDist(p) < 1.06) continue;
            emit(p[0], p[1], p[2], f % 2 ? G.dot : G.colon);
            written++;
          }
        }
        floorRings(rings, emit, rng, [3.6, 4.6, 6.0]);
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.45, 0.7], flex: 1.2 },
      sample: (n, emit, rng) => {
        // dust outside the shell only: inside, the air is still
        let w = 0;
        for (let g = 0; w < n && g < n * 20; g++) {
          const p: Vec3 = [(rng() * 2 - 1) * 10, rng() * 10, (rng() * 2 - 1) * 6 - 1];
          if (shellDist(p) < 1.1) continue;
          emit(p[0], p[1], p[2]);
          w++;
        }
      },
    },
  ];
}

// ── 2 · acoustic room ──────────────────────────────────────────────────────

const RX0 = -6;
const RX1 = 5;
const RH = 4.6;
const RZ0 = -4.5;
const RZ1 = 3;

/** Sound rays from a source, reflected by the room; later legs carry fewer points (absorbed). */
function rays(): Array<{ pts: Vec3[] }> {
  const S: Vec3 = [3.2, 1.6, -3.6];
  const bounce = (p: Vec3, d: Vec3): [Vec3, Vec3] => {
    // march to the first wall of the box and reflect
    let tMin = Infinity;
    let axis = 0;
    const lo: Vec3 = [RX0, 0, RZ0];
    const hi: Vec3 = [RX1, RH, RZ1];
    for (let k = 0; k < 3; k++) {
      if (Math.abs(d[k]) < 1e-6) continue;
      const t = ((d[k] > 0 ? hi[k] : lo[k]) - p[k]) / d[k];
      if (t > 1e-4 && t < tMin) {
        tMin = t;
        axis = k;
      }
    }
    const q = add(p, scale(d, tMin));
    const r: Vec3 = [...d] as Vec3;
    r[axis] = -r[axis];
    return [q, r];
  };
  const out: Array<{ pts: Vec3[] }> = [];
  const dirs: Vec3[] = [[-1, 0.35, 0.4], [-1, -0.2, 0.7], [-0.8, 0.6, 0.15], [-0.5, 0.15, 1], [-1, 0.05, 0.1], [-0.3, 0.8, 0.5], [-0.9, -0.4, 0.3]];
  for (const d0 of dirs) {
    const pts: Vec3[] = [S];
    let p = S;
    let d = norm(d0);
    for (let b = 0; b < 3; b++) {
      const [q, r] = bounce(p, d);
      pts.push(q);
      p = q;
      d = r;
    }
    out.push({ pts });
  }
  return out;
}

function roomParts(): Part[] {
  const furniture: Segment[] = [...transform(tableSegs(1.8, 0.9), placer([-1.2, 0, -0.6]))];
  for (const [x, z, a] of [[-2.3, -0.6, Math.PI / 2], [-0.1, -0.6, -Math.PI / 2], [-1.2, 0.35, Math.PI], [-1.2, -1.55, 0]] as const) furniture.push(...transform(chairSegs(), placer([x, 0, z], a)));
  furniture.push(...boxSegs([2.9, 0.9, -4.1], [3.5, 2.2, -3.4])); // the source: a loudspeaker
  furniture.push(...ringSegs([3.2, 1.75, -3.39], [1, 0, 0], [0, 1, 0], 0.18, 10, G.o));

  const shell: Segment[] = [
    [[RX0, 0, RZ0], [RX1, 0, RZ0], G.dash],
    [[RX0, RH, RZ0], [RX1, RH, RZ0], G.dash],
    [[RX0, 0, RZ0], [RX0, RH, RZ0], G.bar],
    [[RX1, 0, RZ0], [RX1, RH, RZ0], G.bar],
    [[RX0, 0, RZ0], [RX0, 0, RZ1], G.dash],
    [[RX0, RH, RZ0], [RX0, RH, RZ1], G.dash],
    [[RX0, 0, RZ1], [RX0, RH, RZ1], G.bar],
    // the double wall: a second leaf behind the first, seen in section at the cut
    [[RX0 - 0.55, 0, RZ1], [RX0 - 0.55, RH, RZ1], G.bar],
    [[RX0 - 0.55, RH, RZ0], [RX0 - 0.55, RH, RZ1], G.dash],
    [[RX0 - 0.55, 0, RZ1], [RX0, 0, RZ1], G.dash],
    [[RX0 - 0.55, RH, RZ1], [RX0, RH, RZ1], G.dash],
  ];
  // absorber panels on the back wall
  const panels: Array<[number, number, number, number]> = [[-5.4, 1.0, -3.4, 3.4], [-3.0, 1.0, -1.0, 3.4], [-0.6, 1.0, 1.4, 3.4]];
  for (const [x0, y0, x1, y1] of panels) shell.push(...boxSegs([x0, y0, RZ0], [x1, y1, RZ0 + 0.12]));
  // diffuser: stepped wells of different depths
  const wells = [0, 1, 4, 2, 2, 4, 1, 0, 1, 4];
  wells.forEach((d, i) => shell.push(...boxSegs([1.8 + i * 0.3, 2.6, RZ0], [2.1 + i * 0.3, 4.2, RZ0 + 0.1 + d * 0.08])));
  // ceiling baffles
  for (let x = RX0 + 0.8; x < RX1 - 0.4; x += 0.9) shell.push([[x, RH - 0.05, RZ0 + 0.4], [x, RH - 0.05, RZ1 - 0.4], G.dash], [[x, RH - 0.75, RZ0 + 0.4], [x, RH - 0.75, RZ1 - 0.4], G.dash]);

  const R = rays();
  return [
    {
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.75, 1.0] },
      sample: (n, emit, rng) => {
        const [rayPts, furn] = apportion(n, [2.2, 1]);
        // leg weights: each reflection keeps less energy (absorption)
        const legs: Array<[Vec3, Vec3, number, number]> = [];
        R.forEach((r, ri) => r.pts.slice(1).forEach((q, k) => legs.push([r.pts[k], q, Math.pow(0.42, k) * len(sub(q, r.pts[k])), 1000 + ri])));
        const per = apportion(rayPts, legs.map((l) => l[2]));
        legs.forEach(([a, b, , id], i) => {
          const k = R[id - 1000].pts.findIndex((p) => p === a);
          for (let j = 0; j < per[i]; j++) {
            const t = rng();
            const p = mix(a, b, t);
            emit(p[0], p[1], p[2], k === 0 ? G.dash : G.dot, id + Math.min((k + t) / 3, 0.999));
          }
        });
        polyline(furn, emit, rng, furniture, 0.005);
      },
    },
    {
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.55], [G.colon, 0.3], [G.dash, 0.15]], size: [0.6, 0.9] },
      sample: (n, emit, rng) => {
        const [lines, fill, insulation, floor] = apportion(n, [1.6, 1.6, 0.5, 0.8]);
        polyline(lines, emit, rng, shell, 0.004);
        // porous absorbers: dense, irregular texture
        const pp = apportion(fill, panels.map(([x0, y0, x1, y1]) => (x1 - x0) * (y1 - y0)));
        panels.forEach(([x0, y0, x1, y1], i) => quad(pp[i], emit, rng, [x0, y0, RZ0 + 0.1], [x1 - x0, 0, 0], [0, y1 - y0, 0], { jitter: 0.02, glyph: () => (rng() < 0.5 ? G.colon : G.dot) }));
        // insulation between the two leaves of the wall
        quad(insulation, emit, rng, [RX0 - 0.5, 0.05, RZ0], [0.45, 0, 0], [0, RH - 0.1, 0], { jitter: 0.03, glyph: () => G.colon, accept: () => true });
        quad(floor, emit, rng, [RX0, 0, RZ0], [RX1 - RX0, 0, 0], [0, 0, RZ1 - RZ0], { rows: 12, jitter: 0.006 });
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.45, 0.7], flex: 1.0 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [-0.5, 2.3, -0.8], [5.2, 2.1, 3.4], 0.1),
    },
  ];
}

// ── 3 · quiet city ─────────────────────────────────────────────────────────

function cityParts(seed: number): Part[] {
  const vr = mulberry32(seed + 5);
  const buildings: Segment[] = [];
  let x = -10;
  while (x < 9) {
    const w = 2.4 + vr() * 1.6;
    const h = 3.1 * (2 + Math.floor(vr() * 2));
    buildings.push(...facadeSegs(x, x + w, -6, 3, h, { shop: vr() < 0.3 }).segs);
    x += w + 0.35;
  }
  const street: Segment[] = [
    // tram rails, a narrow road, a cycle lane and a footpath
    [[-10, 0.03, 1.6], [10, 0.03, 1.6], G.dash],
    [[-10, 0.03, 2.8], [10, 0.03, 2.8], G.dash],
    [[-10, 0.02, 0.4], [10, 0.02, 0.4], G.dash],
    [[-10, 0.02, -0.4], [10, 0.02, -0.4], G.dash],
    ...dashes([-10, 0.02, 0.0], [10, 0.02, 0.0], 0.5, 0.5, G.dot),
    [[-10, 0.02, -1.6], [10, 0.02, -1.6], G.dash],
  ];
  for (let s = -10; s < 10; s += 0.7) street.push([[s, 0.02, 1.45], [s, 0.02, 2.95], G.dash]);
  // the tram: body, two sets of doors on the street side, sloped cab ends and a pantograph
  const tramLocal: Segment[] = busSegs(9, 2.3);
  for (const dx of [-1.6, 1.6]) {
    for (const ddx of [-0.45, 0.45]) tramLocal.push([[dx + ddx, 0.38, 1.15], [dx + ddx, 2.55, 1.15], G.bar]);
    tramLocal.push([[dx, 0.38, 1.15], [dx, 2.55, 1.15], G.colon]);
  }
  for (const sx of [-1, 1]) {
    tramLocal.push(
      [[sx * 4.5, 3.0, -1.15], [sx * 4.95, 2.2, -1.15], G.slash],
      [[sx * 4.5, 3.0, 1.15], [sx * 4.95, 2.2, 1.15], G.slash],
      [[sx * 4.95, 2.2, -1.15], [sx * 4.95, 2.2, 1.15], G.dash],
      [[sx * 4.95, 2.2, -1.15], [sx * 4.95, 0.5, -1.15], G.bar],
      [[sx * 4.95, 2.2, 1.15], [sx * 4.95, 0.5, 1.15], G.bar],
    );
  }
  tramLocal.push([[-0.6, 3.0, 0], [0.1, 3.75, 0], G.slash], [[0.1, 3.75, 0], [0.7, 3.0, 0], G.slash], [[-0.3, 3.82, 0], [0.5, 3.82, 0], G.dash]);
  const tram: Segment[] = transform(tramLocal, placer([-2.4, 0.05, 2.2], 0));
  street.push([[-10, 3.9, 2.2], [10, 3.9, 2.2], G.dot]);
  const trees: Array<[number, number, number]> = [];
  for (let i = 0; i < 14; i++) trees.push([-9 + i * 1.35 + vr() * 0.4, -2.6 - vr() * 1.6, 2.2 + vr() * 1.4]);
  return [
    {
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dash, 0.4], [G.bar, 0.3], [G.colon, 0.3]], size: [0.8, 1.05], flex: 0.6 },
      sample: (n, emit, rng) => {
        const [tr, tramPts] = apportion(n, [1.5, 1.5]);
        const per = apportion(tr, trees.map(([, , h]) => h));
        trees.forEach(([tx, tz, h], i) => sampleRoundTree(per[i], emit, rng, [tx, 0, tz], h));
        polyline(tramPts, emit, rng, tram, 0.005);
      },
    },
    {
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dash, 0.35], [G.bar, 0.3], [G.dot, 0.35]], size: [0.6, 0.9] },
      sample: (n, emit, rng) => {
        const [b, s, hedge, grass] = apportion(n, [2.4, 0.9, 0.6, 0.9]);
        polyline(b, emit, rng, buildings, 0.004);
        polyline(s, emit, rng, street, 0.004);
        // a planted buffer between the street and the homes
        ellipsoid(hedge, (x, y, z) => emit(x, Math.abs(y), z, rng() < 0.4 ? G.plus : G.dot), rng, [0, 0.1, -2.15], [10, 0.7, 0.3], 0.6);
        // the park lawn behind the trees
        quad(grass, emit, rng, [-10, 0.01, -5.2], [20, 0, 0], [0, 0, 2.4], { jitter: 0.02, glyph: () => (rng() < 0.2 ? G.colon : G.dot) });
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 0.85], [G.plus, 0.15]], size: [0.45, 0.75], flex: 1.8 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [0, 4.4, -3], [10, 2.4, 3.5], 0.1),
    },
  ];
}

// ── 4 · finale ─────────────────────────────────────────────────────────────

const waveY = (x: number, phase = 0) => 4.6 + Math.sin(x * 0.62 + phase) * 0.85 * Math.exp(-Math.pow(x / 9.5, 2) * 1.4);

function finaleParts(): Part[] {
  // echoes of the four chapters, small and far: a cabin, a figure, a network, a lattice
  const echo: Segment[] = [];
  const hz = -7.5;
  echo.push(...boxSegs([-7.6, 0, hz - 0.6], [-6.4, 0.8, hz]), [[-7.7, 0.8, hz], [-7.0, 1.3, hz], G.slash], [[-7.0, 1.3, hz], [-6.3, 0.8, hz], G.backslash]);
  echo.push([[-2.6, 0, hz], [-2.5, 0.8, hz], G.bar], [[-2.4, 0, hz], [-2.5, 0.8, hz], G.bar], [[-2.5, 0.8, hz], [-2.5, 1.4, hz], G.bar], [[-2.75, 1.35, hz], [-2.25, 1.35, hz], G.dash]);
  const net: Vec3[] = Array.from({ length: 7 }, (_, i) => [2.4 + Math.cos(i * 0.9) * 0.6, 0.9 + Math.sin(i * 1.7) * 0.5, hz] as Vec3);
  for (let i = 0; i < net.length; i++) echo.push([net[i], net[(i + 2) % net.length], G.dot]);
  for (let i = 0; i <= 3; i++) echo.push([[6.2 + i * 0.4, 0, hz], [6.2 + i * 0.4, 1.2, hz], G.bar], [[6.2, i * 0.4, hz], [7.4, i * 0.4, hz], G.dash]);
  return [
    {
      // one calm wave, five strands in phase
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dash, 0.4], [G.dot, 0.35], [G.colon, 0.25]], size: [0.8, 1.05], flex: 0.15 },
      sample: (n, emit, rng) => {
        const per = apportion(n, [1, 0.8, 0.65, 0.5, 0.4]);
        per.forEach((m, layer) => {
          for (let k = 0; k < m; k++) {
            const x = (rng() * 2 - 1) * 9.5;
            emit(x, waveY(x, layer * 0.08) - layer * 0.05, 2.0 - layer * 0.35, undefined, layer === 0 ? 1100 + Math.min((x + 9.5) / 19, 0.999) : undefined);
          }
        });
      },
    },
    {
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.8], [G.dash, 0.2]], size: [0.55, 0.85] },
      sample: (n, emit, rng) => {
        const [field, echoes, rings] = apportion(n, [2.4, 0.7, 0.6]);
        const lines = 18;
        const per = apportion(field, Array.from({ length: lines }, (_, i) => 1 - i / (lines * 1.4)));
        for (let i = 0; i < lines; i++) {
          for (let k = 0; k < per[i]; k++) {
            const x = (rng() * 2 - 1) * (10 + i * 0.3);
            emit(x, 2.2 + i * 0.08 + Math.sin(x * 0.62 + i * 0.05) * 0.35 * Math.exp(-i * 0.06), 0.4 - i * 0.5, G.dot);
          }
        }
        polyline(echoes, emit, rng, echo, 0.004);
        floorRings(rings, emit, rng, [2.2, 4.4, 6.6, 8.8]);
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.45, 0.7], flex: 0.6 },
      sample: (n, emit) => {
        for (let i = 0; i < n; i++) {
          const d = fibDir(i, n);
          emit(d[0] * 11, 4.6 + d[1] * 5, d[2] * 7 - 1);
        }
      },
    },
  ];
}

export const orderedField = env("orderedField", () => fieldParts());
export const protection = env("protection", () => protectionParts());
export const acousticRoom = env("acousticRoom", () => roomParts());
export const quietCity = env("quietCity", cityParts);
export const finale = env("finale", () => finaleParts());
