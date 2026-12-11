/**
 * Construction kit shared by the environments: placement helpers and
 * line-drawing builders for recurring objects (seats, tables, vehicles,
 * facades, lamp posts, trees). Builders return segments in local space, to be
 * placed with `placer` and sampled with `polyline`.
 *
 * Local conventions: y is up; vehicles point along +x; seats face +z.
 */
import type { Vec3 } from "@/types";
import type { Emit } from "@/scenes/particles/compose";
import { apportion } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { boxEdgeSegments, cylinder, ellipsoid, cone } from "@/scenes/particles/samplers";
import type { Rng } from "@/utils/random";

export type Segment = [Vec3, Vec3, number?];

/** Local → world placement with a rotation about the vertical axis. */
export function placer(origin: Vec3, angle = 0) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return ([x, y, z]: Vec3): Vec3 => [origin[0] + x * c + z * s, origin[1] + y, origin[2] - x * s + z * c];
}

export function transform(segs: Segment[], f: (p: Vec3) => Vec3): Segment[] {
  return segs.map(([a, b, g]): Segment => [f(a), f(b), g]);
}

/** Box edges with glyphs by orientation: verticals "|", horizontals "-". */
export function boxSegs(min: Vec3, max: Vec3, vertical: number = G.bar, horizontal: number = G.dash): Segment[] {
  return boxEdgeSegments(min, max).map(([a, b]): Segment => [a, b, a[1] !== b[1] ? vertical : horizontal]);
}

/** Closed polygon approximating a circle in the plane (U, V) around c. */
export function ringSegs(c: Vec3, U: Vec3, V: Vec3, r: number, sides = 16, glyph?: number): Segment[] {
  const p = (k: number): Vec3 => {
    const a = (k / sides) * Math.PI * 2;
    const ca = Math.cos(a) * r;
    const sa = Math.sin(a) * r;
    return [c[0] + U[0] * ca + V[0] * sa, c[1] + U[1] * ca + V[1] * sa, c[2] + U[2] * ca + V[2] * sa];
  };
  return Array.from({ length: sides }, (_, k): Segment => [p(k), p(k + 1), glyph]);
}

/** A wheel in the XY plane at depth z: tyre, rim and a few spokes. */
export function wheelSegs(cx: number, cy: number, z: number, r: number, spokes = 5): Segment[] {
  const segs = [...ringSegs([cx, cy, z], [1, 0, 0], [0, 1, 0], r, 18, G.o), ...ringSegs([cx, cy, z], [1, 0, 0], [0, 1, 0], r * 0.55, 12, G.colon)];
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * Math.PI * 2;
    segs.push([[cx, cy, z], [cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, z], G.colon]);
  }
  return segs;
}

/** Sofa or armchair: width along x, front facing +z, centred on x. */
export function seatSegments(width: number, depth: number): Segment[] {
  const hw = width / 2;
  const arm = 0.2;
  const segs: Segment[] = [
    ...boxEdgeSegments([-hw, 0.12, 0], [hw, 0.44, depth]),
    ...boxEdgeSegments([-hw, 0.44, 0], [hw, 0.86, 0.22]),
    ...boxEdgeSegments([-hw, 0.12, 0], [-hw + arm, 0.62, depth]),
    ...boxEdgeSegments([hw - arm, 0.12, 0], [hw, 0.62, depth]),
  ];
  const inner = width - 2 * arm;
  const cushions = Math.max(1, Math.round(inner / 0.75));
  for (let k = 1; k < cushions; k++) {
    const x = -hw + arm + (inner * k) / cushions;
    segs.push([[x, 0.46, 0.22], [x, 0.46, depth], G.colon], [[x, 0.46, 0.2], [x, 0.84, 0.2], G.colon]);
  }
  segs.push([[-hw + arm, 0.46, depth - 0.02], [hw - arm, 0.46, depth - 0.02], G.dash]);
  for (const x of [-hw + 0.06, hw - 0.06]) for (const z of [0.06, depth - 0.06]) segs.push([[x, 0, z], [x, 0.12, z], G.bar]);
  return segs;
}

/** Dining / café chair, centred, back towards -z, facing +z. */
export function chairSegs(): Segment[] {
  const s = 0.21;
  const segs: Segment[] = [...boxSegs([-s, 0.44, -s], [s, 0.47, s])];
  for (const x of [-s, s]) for (const z of [-s, s]) segs.push([[x * 0.92, 0, z * 0.92], [x * 0.92, 0.44, z * 0.92], G.bar]);
  segs.push(
    [[-s, 0.47, -s], [-s, 0.92, -s], G.bar],
    [[s, 0.47, -s], [s, 0.92, -s], G.bar],
    [[-s, 0.92, -s], [s, 0.92, -s], G.dash],
    [[-s, 0.74, -s], [s, 0.74, -s], G.dash],
  );
  return segs;
}

/** Table: rectangular (w × d) or, when d is 0, round with diameter w. Centred. */
export function tableSegs(w: number, d: number, h = 0.75): Segment[] {
  if (d === 0) {
    const r = w / 2;
    return [
      ...ringSegs([0, h, 0], [1, 0, 0], [0, 0, 1], r, 18, G.dash),
      [[0, 0, 0], [0, h, 0], G.bar],
      ...ringSegs([0, 0.01, 0], [1, 0, 0], [0, 0, 1], r * 0.45, 10, G.colon),
    ];
  }
  const segs: Segment[] = boxSegs([-w / 2, h - 0.05, -d / 2], [w / 2, h, d / 2]);
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) for (const z of [-d / 2 + 0.05, d / 2 - 0.05]) segs.push([[x, 0, z], [x, h - 0.05, z], G.bar]);
  return segs;
}

/** Passenger car, length along x (front at +x), centred. */
export function carSegs(L = 4.2, W = 1.75): Segment[] {
  const hl = L / 2;
  const hw = W / 2;
  const r = 0.33;
  const segs: Segment[] = [];
  // lower body
  segs.push(...boxSegs([-hl, 0.32, -hw], [hl, 0.84, hw]));
  // glasshouse: roof plus pillars to the belt line
  const roof: [number, number] = [-hl * 0.42, hl * 0.22];
  const yR = 1.42;
  const zi = hw - 0.12;
  for (const z of [-zi, zi]) {
    segs.push(
      [[roof[0], yR, z], [roof[1], yR, z], G.dash],
      [[-hl * 0.78, 0.86, z], [roof[0], yR, z], G.backslash],
      [[hl * 0.55, 0.86, z], [roof[1], yR, z], G.slash],
      [[(roof[0] + roof[1]) / 2 - 0.1, 0.86, z], [(roof[0] + roof[1]) / 2 - 0.1, yR, z], G.bar],
    );
  }
  segs.push([[roof[0], yR, -zi], [roof[0], yR, zi], G.dash], [[roof[1], yR, -zi], [roof[1], yR, zi], G.dash]);
  // wheels, lights, door seams
  for (const x of [-hl * 0.64, hl * 0.64]) for (const z of [-hw, hw]) segs.push(...wheelSegs(x, r, z, r, 4));
  for (const z of [-hw + 0.25, hw - 0.25]) {
    segs.push(...ringSegs([hl + 0.01, 0.66, z], [0, 0, 1], [0, 1, 0], 0.08, 8, G.o));
    segs.push([[-hl - 0.01, 0.62, z - 0.1], [-hl - 0.01, 0.62, z + 0.1], G.colon]);
  }
  return segs;
}

/** Truck: cab at +x, box body behind. */
export function truckSegs(L = 8.5, W = 2.4): Segment[] {
  const hl = L / 2;
  const hw = W / 2;
  const cab = 2.0;
  const segs: Segment[] = [
    ...boxSegs([hl - cab, 0.55, -hw + 0.05], [hl, 2.45, hw - 0.05]),
    ...boxSegs([-hl, 0.95, -hw], [hl - cab - 0.15, 3.6, hw]),
  ];
  for (const z of [-hw + 0.05, hw - 0.05]) segs.push([[hl - cab + 0.2, 1.55, z], [hl - 0.15, 1.55, z], G.dash], [[hl - 0.15, 1.55, z], [hl - 0.15, 2.3, z], G.bar]);
  // ribs on the box
  for (let k = 1; k < 7; k++) {
    const x = -hl + (k * (L - cab - 0.15)) / 7;
    for (const z of [-hw, hw]) segs.push([[x, 0.95, z], [x, 3.6, z], G.colon]);
  }
  for (const x of [hl - 1.1, -hl + 1.0, -hl + 2.1]) for (const z of [-hw, hw]) segs.push(...wheelSegs(x, 0.5, z, 0.5, 5));
  return segs;
}

/** City bus: long box with a window band. */
export function busSegs(L = 11, W = 2.5): Segment[] {
  const hl = L / 2;
  const hw = W / 2;
  const segs: Segment[] = [...boxSegs([-hl, 0.38, -hw], [hl, 3.0, hw])];
  for (const z of [-hw, hw]) {
    segs.push([[-hl, 1.25, z], [hl, 1.25, z], G.dash], [[-hl, 2.55, z], [hl, 2.55, z], G.dash]);
    for (let k = 1; k < 9; k++) {
      const x = -hl + (k * L) / 9;
      segs.push([[x, 1.25, z], [x, 2.55, z], G.bar]);
    }
  }
  for (const x of [hl - 2.2, -hl + 2.6]) for (const z of [-hw, hw]) segs.push(...wheelSegs(x, 0.48, z, 0.48, 5));
  return segs;
}

/** Street lamp: pole, arm towards +x, and a lamp head. */
export function lampPostSegs(h = 5.2, arm = 1.3): Segment[] {
  return [
    [[0, 0, 0], [0, h, 0], G.bar],
    [[0, h, 0], [arm, h + 0.15, 0], G.dash],
    [[arm - 0.35, h + 0.05, -0.12], [arm + 0.1, h + 0.05, -0.12], G.dash],
    [[arm - 0.35, h + 0.05, 0.12], [arm + 0.1, h + 0.05, 0.12], G.dash],
    [[arm - 0.35, h + 0.05, -0.12], [arm - 0.35, h + 0.05, 0.12], G.dash],
    [[arm + 0.1, h + 0.05, -0.12], [arm + 0.1, h + 0.05, 0.12], G.dash],
  ];
}

/** Traffic light on a pole, three lamps facing +z. */
export function trafficLightSegs(h = 3.2): Segment[] {
  const segs: Segment[] = [[[0, 0, 0], [0, h, 0], G.bar], ...boxSegs([-0.17, h, -0.12], [0.17, h + 0.95, 0.12])];
  for (let k = 0; k < 3; k++) segs.push(...ringSegs([0, h + 0.18 + k * 0.3, 0.13], [1, 0, 0], [0, 1, 0], 0.09, 10, G.o));
  return segs;
}

/**
 * Building block facing +z with its front at z: outline, floors and window
 * frames. Returns segments; lit window centres are returned for dot fills.
 */
export function facadeSegs(x0: number, x1: number, z: number, depth: number, h: number, opts: { floorH?: number; bay?: number; shop?: boolean } = {}) {
  const { floorH = 3.1, bay = 1.5, shop = false } = opts;
  const segs: Segment[] = boxSegs([x0, 0, z - depth], [x1, h, z]);
  const windows: Vec3[] = [];
  const bays = Math.max(1, Math.round((x1 - x0) / bay));
  const bw = (x1 - x0) / bays;
  for (let y = shop ? floorH : 0; y + floorH <= h + 0.01; y += floorH) {
    if (y > 0) segs.push([[x0, y, z], [x1, y, z], G.colon]);
    for (let b = 0; b < bays; b++) {
      const wx0 = x0 + b * bw + bw * 0.25;
      const wx1 = x0 + (b + 1) * bw - bw * 0.25;
      const wy0 = y + floorH * 0.3;
      const wy1 = y + floorH * 0.8;
      segs.push([[wx0, wy0, z], [wx1, wy0, z], G.dash], [[wx0, wy0, z], [wx0, wy1, z], G.bar], [[wx1, wy0, z], [wx1, wy1, z], G.bar], [[wx0, wy1, z], [wx1, wy1, z], G.dash]);
      windows.push([(wx0 + wx1) / 2, (wy0 + wy1) / 2, z]);
    }
  }
  if (shop) {
    // shopfront: wide glazing and an awning line
    segs.push([[x0 + 0.2, 0.35, z + 0.01], [x1 - 0.2, 0.35, z + 0.01], G.dash], [[x0 + 0.2, 2.5, z + 0.01], [x1 - 0.2, 2.5, z + 0.01], G.dash]);
    segs.push([[x0, 2.75, z + 0.9], [x1, 2.75, z + 0.9], G.dash], [[x0, 2.75, z + 0.9], [x0, 3.05, z], G.slash], [[x1, 2.75, z + 0.9], [x1, 3.05, z], G.slash]);
  }
  return { segs, windows };
}

/** Deciduous tree: trunk and a cloudy crown with a few "o". */
export function sampleRoundTree(n: number, emit: Emit, rng: Rng, base: Vec3, h: number) {
  const [trunk, crown] = apportion(n, [0.12, 0.88]);
  cylinder(trunk, emit, rng, base, 0.09, h * 0.5, G.bar);
  const withO: Emit = (x, y, z) => emit(x, y, z, rng() < 0.3 ? G.o : rng() < 0.5 ? G.star : G.plus);
  ellipsoid(crown, withO, rng, [base[0], base[1] + h * 0.68, base[2]], [h * 0.24, h * 0.24, h * 0.24], 0.65);
}

/** Conifer: stacked rim-biased cones (same recipe as the forest). */
export function sampleConifer(n: number, emit: Emit, rng: Rng, base: Vec3, h: number) {
  const [trunk, crown] = apportion(n, [0.07, 0.93]);
  cylinder(trunk, emit, rng, base, 0.08, h * 0.32, G.bar);
  const radii = [0, 1, 2, 3].map((j) => h * 0.23 * (1 - j * 0.2));
  const counts = apportion(crown, radii.map((r) => r * r));
  radii.forEach((r, j) =>
    cone(counts[j], emit, rng, [base[0], base[1] + h * (0.2 + j * 0.17), base[2]], r, h * 0.34, { fill: 0.05, jitter: 0.025, droop: 0.1, rimBias: 0.28 }),
  );
}

/** Points along a list of segments drawn as dots at a fixed spacing (dashed road marks). */
export function dashes(from: Vec3, to: Vec3, dash: number, gap: number, glyph: number = G.dash): Segment[] {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const dir: Vec3 = [(to[0] - from[0]) / len, (to[1] - from[1]) / len, (to[2] - from[2]) / len];
  const segs: Segment[] = [];
  for (let s = 0; s < len; s += dash + gap) {
    const e = Math.min(len, s + dash);
    segs.push([[from[0] + dir[0] * s, from[1] + dir[1] * s, from[2] + dir[2] * s], [from[0] + dir[0] * e, from[1] + dir[1] * e, from[2] + dir[2] * e], glyph]);
  }
  return segs;
}
