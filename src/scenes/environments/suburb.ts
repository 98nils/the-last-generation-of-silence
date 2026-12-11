/**
 * 50 dB · A quiet suburb.
 * Purdue's reference table: "Quiet suburb, conversation at home — 50 dB".
 * Three gabled houses behind small gardens and picket fences, a street with a
 * parked car, a few deciduous trees. The home of 40 dB, seen from outside.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part, type Emit } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid, polyline, quad, triangle } from "@/scenes/particles/samplers";
import { mulberry32, type Rng } from "@/utils/random";
import { boxSegs, carSegs, dashes, placer, sampleRoundTree, transform, type Segment } from "./kit";

const HOUSE_Z = -3.4; // front wall of the houses
const FENCE_Z = -1.05;
const ROAD: [number, number] = [0.15, 3.4];

interface House {
  x: number;
  w: number;
  d: number;
  wallH: number;
  ridgeH: number;
  lit: boolean;
}

const HOUSES: House[] = [
  { x: -6.2, w: 3.6, d: 3.2, wallH: 2.6, ridgeH: 4.4, lit: false },
  { x: -1.0, w: 4.0, d: 3.4, wallH: 2.8, ridgeH: 4.8, lit: true },
  { x: 4.3, w: 3.4, d: 3.0, wallH: 2.5, ridgeH: 4.2, lit: false },
];

/** A house, ridge running front-to-back so the front shows a gable. */
function sampleHouse(n: number, emit: Emit, rng: Rng, h: House) {
  const { x, w, d, wallH, ridgeH } = h;
  const hw = w / 2;
  const zf = HOUSE_Z;
  const zb = zf - d;
  const [walls, gable, roof, lines, glass] = apportion(n, [3.4, 1, 3.2, 2.2, h.lit ? 0.7 : 0.25]);
  const doorX: [number, number] = [x - 0.45, x + 0.45];
  const win = (u: number) => {
    const wx = x - hw + u * w;
    return (wx > x - hw + 0.4 && wx < x - hw + 1.3) || (wx > x + hw - 1.3 && wx < x + hw - 0.4);
  };
  const [front, side] = apportion(walls, [1.4, 1]);
  // clapboard: horizontal courses on the front, carved for door and windows
  quad(front, emit, rng, [x - hw, 0, zf], [w, 0, 0], [0, wallH, 0], {
    rows: 12,
    jitter: 0.006,
    glyph: () => G.dash,
    accept: (u, v) => {
      const wx = x - hw + u * w;
      if (wx > doorX[0] && wx < doorX[1] && v < 0.78) return false;
      if (win(u) && v > 0.36 && v < 0.78) return false;
      return true;
    },
  });
  quad(side, emit, rng, [x + hw, 0, zb], [0, 0, d], [0, wallH, 0], { rows: 12, jitter: 0.006, glyph: () => G.dash });
  triangle(gable, emit, rng, [x - hw, wallH, zf], [x + hw, wallH, zf], [x, ridgeH, zf], 6, G.dash);
  // roof slopes with shingle courses
  const [left, right] = apportion(roof, [1, 1]);
  quad(left, emit, rng, [x - hw - 0.3, wallH - 0.2, zf + 0.3], [0, 0, -(d + 0.6)], [hw + 0.3, ridgeH - wallH + 0.2, 0], { rows: 9, jitter: 0.006, glyph: () => G.slash });
  quad(right, emit, rng, [x + hw + 0.3, wallH - 0.2, zf + 0.3], [0, 0, -(d + 0.6)], [-(hw + 0.3), ridgeH - wallH + 0.2, 0], { rows: 9, jitter: 0.006, glyph: () => G.backslash });
  const segs: Segment[] = [
    ...boxSegs([x - hw, 0, zb], [x + hw, wallH, zf]),
    [[x - hw - 0.3, wallH - 0.2, zf + 0.3], [x, ridgeH, zf + 0.3], G.slash],
    [[x + hw + 0.3, wallH - 0.2, zf + 0.3], [x, ridgeH, zf + 0.3], G.backslash],
    [[x, ridgeH, zf + 0.3], [x, ridgeH, zb - 0.3], G.dash],
    // door and windows
    [[doorX[0], 0, zf + 0.01], [doorX[0], 2.0, zf + 0.01], G.bar],
    [[doorX[1], 0, zf + 0.01], [doorX[1], 2.0, zf + 0.01], G.bar],
    [[doorX[0], 2.0, zf + 0.01], [doorX[1], 2.0, zf + 0.01], G.dash],
    // porch step and path to the gate
    [[doorX[0] - 0.2, 0.15, zf + 0.5], [doorX[1] + 0.2, 0.15, zf + 0.5], G.dash],
  ];
  for (const [a, b] of [[x - hw + 0.4, x - hw + 1.3], [x + hw - 1.3, x + hw - 0.4]]) {
    const y0 = wallH * 0.36;
    const y1 = wallH * 0.78;
    segs.push(
      [[a, y0, zf + 0.01], [b, y0, zf + 0.01], G.dash],
      [[a, y1, zf + 0.01], [b, y1, zf + 0.01], G.dash],
      [[a, y0, zf + 0.01], [a, y1, zf + 0.01], G.bar],
      [[b, y0, zf + 0.01], [b, y1, zf + 0.01], G.bar],
      [[(a + b) / 2, y0, zf + 0.01], [(a + b) / 2, y1, zf + 0.01], G.bar],
    );
  }
  polyline(lines, emit, rng, segs, 0.005);
  // window glass: a lit window glows with dense dots, dark ones stay faint
  for (let i = 0; i < glass; i++) {
    const left = rng() < 0.5;
    const a = left ? x - hw + 0.45 : x + hw - 1.25;
    emit(a + rng() * 0.8, wallH * (0.38 + rng() * 0.38), zf - 0.02, h.lit ? G.colon : G.dot);
  }
}

function suburbParts(): Part[] {
  const car = transform(carSegs(4.1, 1.75), placer([2.2, 0, 0.95]));
  const trees: Array<[Vec3, number]> = [
    [[-3.7, 0, -6.6], 6.2],
    [[1.8, 0, -7.4], 6.8],
    [[7.4, 0, -2.0], 4.6],
    [[-9.2, 0, -5.8], 5.6],
  ];
  return [
    // ── SURROUND ────────────────────────────────────────────────────────────
    {
      // Lawns between houses and fences
      group: "surround",
      weight: 16,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.25], [G.dash, 0.15]], size: [0.65, 0.9], flex: 0.15 },
      sample: (n, emit, rng) =>
        quad(n, emit, rng, [-10, 0, -7.5], [20, 0, 0], [0, 0, 7.5 + FENCE_Z], {
          jitter: 0.01,
          accept: (u) => rng() < 1 - Math.pow(Math.abs(u - 0.5) * 2, 3),
        }),
    },
    {
      // Road surface, kerbs, centre line, sidewalk slabs
      group: "surround",
      weight: 17,
      style: { glyphs: [[G.dash, 0.6], [G.dot, 0.4]] },
      sample: (n, emit, rng) => {
        const [surface, marks] = apportion(n, [1.1, 1]);
        quad(surface, emit, rng, [-11, 0, ROAD[0]], [22, 0, 0], [0, 0, ROAD[1] - ROAD[0]], {
          rows: 10,
          jitter: 0.01,
          glyph: () => G.dot,
          accept: (u) => rng() < 1 - Math.pow(Math.abs(u - 0.5) * 2, 3),
        });
        const mid = (ROAD[0] + ROAD[1]) / 2;
        polyline(marks, emit, rng, [
          [[-11, 0.02, ROAD[0]], [11, 0.02, ROAD[0]], G.dash],
          [[-11, 0.02, ROAD[1]], [11, 0.02, ROAD[1]], G.dash],
          [[-11, 0.02, FENCE_Z + 0.25], [11, 0.02, FENCE_Z + 0.25], G.dash],
          ...dashes([-11, 0.02, mid], [11, 0.02, mid], 0.9, 0.9),
          ...Array.from({ length: 22 }, (_, k): Segment => [[-11 + k, 0.02, FENCE_Z + 0.25], [-11 + k, 0.02, ROAD[0]], G.colon]),
        ]);
      },
    },
    {
      // Picket fences with gates opposite each door
      group: "surround",
      weight: 10,
      style: { glyphs: [[G.bar, 1]] },
      sample: (n, emit, rng) => {
        const segs: Segment[] = [];
        for (let x = -9.5; x <= 9.5; x += 0.16) {
          if (HOUSES.some((h) => Math.abs(x - h.x) < 0.5)) continue;
          segs.push([[x, 0, FENCE_Z], [x, 0.85, FENCE_Z], G.bar]);
        }
        segs.push([[-9.5, 0.62, FENCE_Z], [9.5, 0.62, FENCE_Z], G.dash], [[-9.5, 0.25, FENCE_Z], [9.5, 0.25, FENCE_Z], G.dash]);
        // garden paths
        for (const h of HOUSES) segs.push([[h.x - 0.35, 0.01, HOUSE_Z + 0.5], [h.x - 0.35, 0.01, FENCE_Z], G.colon], [[h.x + 0.35, 0.01, HOUSE_Z + 0.5], [h.x + 0.35, 0.01, FENCE_Z], G.colon]);
        polyline(n, emit, rng, segs, 0.004);
      },
    },
    {
      group: "surround",
      weight: 24,
      style: { glyphs: [[G.star, 0.4], [G.plus, 0.35], [G.o, 0.25]], flex: 0.6 },
      sample: (n, emit, rng) => {
        const per = apportion(n, trees.map(([, h]) => h * h));
        trees.forEach(([b, h], i) => sampleRoundTree(per[i], emit, rng, b, h));
      },
    },

    // ── CORE ────────────────────────────────────────────────────────────────
    {
      group: "core",
      weight: 78,
      style: { glyphs: [[G.dash, 1]] },
      sample: (n, emit, rng) => {
        const per = apportion(n, HOUSES.map((h) => h.w * h.ridgeH));
        HOUSES.forEach((h, i) => sampleHouse(per[i], emit, rng, h));
      },
    },
    {
      group: "core",
      weight: 14,
      style: { glyphs: [[G.dash, 0.5], [G.bar, 0.3], [G.colon, 0.2]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, car, 0.005),
    },
    {
      // Chimneys and letterboxes
      group: "core",
      weight: 4,
      style: { glyphs: [[G.bar, 0.6], [G.dash, 0.4]] },
      sample: (n, emit, rng) => {
        const segs: Segment[] = [];
        for (const h of HOUSES) {
          const cx = h.x + h.w * 0.22;
          const cz = HOUSE_Z - h.d * 0.6;
          segs.push(...boxSegs([cx - 0.2, h.wallH + 0.9, cz - 0.2], [cx + 0.2, h.ridgeH + 0.4, cz + 0.2]));
          segs.push([[h.x + 0.8, 0, FENCE_Z + 0.15], [h.x + 0.8, 1.05, FENCE_Z + 0.15], G.bar], ...boxSegs([h.x + 0.65, 1.05, FENCE_Z + 0.05], [h.x + 0.95, 1.3, FENCE_Z + 0.35]));
        }
        polyline(n, emit, rng, segs, 0.004);
      },
    },

    // ── ATMOSPHERE ──────────────────────────────────────────────────────────
    {
      // Evening air and a few drifting leaves
      group: "atmosphere",
      weight: 70,
      style: { glyphs: [[G.dot, 0.9], [G.colon, 0.1]], size: [0.5, 0.8], flex: 1.5 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [-1, 2.4, -2.5], [7, 2.2, 3.5], 0.1),
    },
    {
      group: "atmosphere",
      weight: 30,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.5, 0.75], flex: 1.4 },
      sample: (n, emit, rng) => {
        // a thin thread of smoke from the lit house's chimney
        const h = HOUSES[1];
        const cx = h.x + h.w * 0.22;
        const cz = HOUSE_Z - h.d * 0.6;
        for (let i = 0; i < n; i++) {
          const t = Math.pow(rng(), 0.7);
          emit(cx + t * 1.6 + (rng() - 0.5) * 0.25 * (0.3 + t), h.ridgeH + 0.5 + t * 2.4, cz + (rng() - 0.5) * 0.25 * (0.3 + t));
        }
      },
    },
  ];
}

export const suburb: EnvironmentDefinition = {
  id: "suburb",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, suburbParts());
  },
};
