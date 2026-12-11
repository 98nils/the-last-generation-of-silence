/**
 * 30 dB · A library reading room.
 * One-point-perspective hall: bookcases on both sides, an arched window at the
 * far end, a long reading table at the centre, light falling through dust.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { archOutline, boxEdgeSegments, cylinder, ellipsoid, polyline, quad, rectOutline, shadeOutline } from "@/scenes/particles/samplers";
import { mulberry32, randRange, weightedPick, type Rng } from "@/utils/random";

const HALL_X = 4.4; // back of side bookcases
const FACE_X = 3.85; // front face of side bookcases
const Z_FAR = -10.9;
const Z_NEAR = 1.6;
const CASE_H = 3.9;
const SHELF_GAP = 0.62;
const SHELVES = 6;
const CEIL = 5.0;

type Segment = [Vec3, Vec3, number?];

interface Case {
  /** "side" cases run along z; "back" cases run along x */
  kind: "side" | "back";
  sign: number;
  a: number; // start (z for side, x for back)
  b: number; // end
}

function layoutCases(): Case[] {
  const cases: Case[] = [];
  const len = 2.4;
  for (const sign of [-1, 1]) {
    for (let z = Z_FAR + 0.15; z + len <= Z_NEAR + 0.01; z += len + 0.08) {
      cases.push({ kind: "side", sign, a: z, b: z + len });
    }
    cases.push({ kind: "back", sign, a: sign < 0 ? -HALL_X : 1.75, b: sign < 0 ? -1.75 : HALL_X });
  }
  return cases;
}

/** Map (along, height, depth-from-face) → world position for a case. */
function caseToWorld(c: Case, along: number, y: number, inset = 0): Vec3 {
  if (c.kind === "side") return [c.sign * (FACE_X + inset), y, along];
  return [along, y, Z_FAR + 0.55 - inset];
}

function caseFrameSegments(c: Case): Segment[] {
  if (c.kind === "side") {
    const x0 = c.sign * FACE_X;
    const x1 = c.sign * HALL_X;
    return boxEdgeSegments([Math.min(x0, x1), 0, c.a], [Math.max(x0, x1), CASE_H, c.b]).map(
      ([p, q]): Segment => [p, q, p[1] !== q[1] ? G.bar : G.dash],
    );
  }
  return boxEdgeSegments([c.a, 0, Z_FAR], [c.b, CASE_H, Z_FAR + 0.55]).map(
    ([p, q]): Segment => [p, q, p[1] !== q[1] ? G.bar : G.dash],
  );
}

function shelfSegments(c: Case): Segment[] {
  const segs: Segment[] = [];
  for (let k = 0; k <= SHELVES; k++) {
    const y = 0.1 + k * SHELF_GAP;
    segs.push([caseToWorld(c, c.a, y), caseToWorld(c, c.b, y), G.dash]);
  }
  return segs;
}

/** Book spines as vertical segments, with gaps and the occasional leaning book. */
function bookSegments(c: Case, rng: Rng): Segment[] {
  const segs: Segment[] = [];
  for (let k = 0; k < SHELVES; k++) {
    const base = 0.1 + k * SHELF_GAP + 0.03;
    let s = c.a + 0.06;
    while (s < c.b - 0.08) {
      const w = randRange(rng, 0.055, 0.13);
      if (rng() < 0.07) {
        s += w * randRange(rng, 1.5, 4); // gap on the shelf
        continue;
      }
      const h = randRange(rng, 0.34, 0.53);
      const lean = rng() < 0.05 ? randRange(rng, 0.08, 0.16) : 0;
      const glyph = weightedPick(rng, [[G.bar, 0.68], [G.colon, 0.22], [G.plus, 0.1]] as const);
      const mid = s + w / 2;
      const inset = randRange(rng, 0.02, 0.07);
      segs.push([caseToWorld(c, mid, base, inset), caseToWorld(c, mid + lean, base + h, inset), lean ? G.slash : glyph]);
      if (w > 0.1) {
        // thick books get a second spine line → reads as a volume
        segs.push([caseToWorld(c, s + w * 0.85, base, inset), caseToWorld(c, s + w * 0.85 + lean, base + h * 0.97, inset), glyph]);
      }
      s += w + 0.008;
    }
  }
  return segs;
}

function libraryParts(seed: number): Part[] {
  const cases = layoutCases();
  const bookRng = mulberry32(seed + 7);
  const books = cases.flatMap((c) => bookSegments(c, bookRng));
  const frames = cases.flatMap((c) => [...caseFrameSegments(c), ...shelfSegments(c)]);

  const tableTop = 0.78;
  const lampZs = [-4.7, -2.5];
  const pendantZs = [-5.4, -3.6, -1.8];

  return [
    // ── SURROUND: architecture that the forest becomes ─────────────────────────
    {
      group: "surround",
      weight: 14,
      style: { glyphs: [[G.dash, 1]], size: [0.85, 1.05] },
      sample: (n, emit, rng) => polyline(n, emit, rng, frames, 0.006),
    },
    {
      group: "surround",
      weight: 46,
      style: { glyphs: [[G.bar, 1]], size: [0.85, 1.1] },
      sample: (n, emit, rng) => polyline(n, emit, rng, books, 0.004),
    },
    {
      // Floorboards running towards the window
      group: "surround",
      weight: 17,
      style: { glyphs: [[G.dot, 0.7], [G.colon, 0.2], [G.dash, 0.1]], size: [0.7, 0.95] },
      sample: (n, emit, rng) =>
        quad(n, emit, rng, [-FACE_X, 0, Z_FAR], [0, 0, Z_NEAR + 0.8 - Z_FAR], [2 * FACE_X, 0, 0], { rows: 24, jitter: 0.008 }),
    },
    {
      // Ceiling beams crossing the hall
      group: "surround",
      weight: 9,
      style: { glyphs: [[G.dash, 0.7], [G.plus, 0.3]] },
      sample: (n, emit, rng) => {
        const segs: Segment[] = [];
        for (let z = Z_FAR + 0.6; z < Z_NEAR + 1; z += 2.5) {
          segs.push(...boxEdgeSegments([-HALL_X, CEIL - 0.28, z], [HALL_X, CEIL, z + 0.3]));
        }
        segs.push([[-HALL_X, CEIL, Z_FAR], [-HALL_X, CEIL, Z_NEAR]], [[HALL_X, CEIL, Z_FAR], [HALL_X, CEIL, Z_NEAR]]);
        polyline(n, emit, rng, segs, 0.006);
      },
    },
    {
      // Runner rug under the table
      group: "surround",
      weight: 3.5,
      style: { glyphs: [[G.colon, 0.5], [G.dash, 0.5]] },
      sample: (n, emit, rng) => {
        const [o, i] = apportion(n, [1.2, 1]);
        rectOutline(o, emit, rng, [-1.75, 0.02, -7.2], [3.5, 0, 0], [0, 0, 7.2]);
        rectOutline(i, emit, rng, [-1.5, 0.02, -6.95], [3.0, 0, 0], [0, 0, 6.7]);
      },
    },

    // ── CORE: furniture and the window that the cabin becomes ─────────────────
    {
      // Arched window, double frame, mullions and transoms
      group: "core",
      weight: 26,
      style: { glyphs: [[G.plus, 0.6], [G.colon, 0.4]], size: [0.9, 1.1] },
      sample: (n, emit, rng) => {
        const z = Z_FAR + 0.05;
        const [outer, inner, mull, glass] = apportion(n, [1.2, 1, 1.1, 0.9]);
        archOutline(outer, emit, rng, 0, 0.9, z, 2.9, 3.9);
        archOutline(inner, emit, rng, 0, 1.0, z + 0.04, 2.6, 3.65);
        polyline(mull, emit, rng, [
          [[0, 1.0, z + 0.05], [0, 4.6, z + 0.05], G.bar],
          [[-0.65, 1.0, z + 0.05], [-0.65, 3.6, z + 0.05], G.colon],
          [[0.65, 1.0, z + 0.05], [0.65, 3.6, z + 0.05], G.colon],
          [[-1.3, 1.9, z + 0.05], [1.3, 1.9, z + 0.05], G.dash],
          [[-1.3, 2.8, z + 0.05], [1.3, 2.8, z + 0.05], G.dash],
        ]);
        for (let i = 0; i < glass; i++) {
          const x = (rng() - 0.5) * 2.5;
          const y = 1.05 + rng() * 3.4;
          const r = 1.25;
          if (y > 3.35 && Math.hypot(x, y - 3.35) > r) {
            i--;
            continue;
          }
          emit(x, y, z + 0.02, rng() < 0.85 ? G.dot : G.colon);
        }
      },
    },
    {
      // Long reading table
      group: "core",
      weight: 24,
      style: { glyphs: [[G.dash, 0.7], [G.colon, 0.3]] },
      sample: (n, emit, rng) => {
        const [top, edges, legs] = apportion(n, [1.6, 1, 0.6]);
        quad(top, emit, rng, [-0.95, tableTop, -6.1], [0, 0, 4.7], [1.9, 0, 0], { rows: 7, jitter: 0.006 });
        polyline(edges, emit, rng, boxEdgeSegments([-0.95, tableTop - 0.09, -6.1], [0.95, tableTop, -1.4]), 0.005);
        const legSegs: Segment[] = [];
        for (const x of [-0.85, 0.85]) for (const z of [-6.0, -3.75, -1.5]) legSegs.push([[x, 0, z], [x, tableTop - 0.09, z], G.bar]);
        polyline(legs, emit, rng, legSegs, 0.01);
      },
    },
    {
      // Chairs
      group: "core",
      weight: 16,
      style: { glyphs: [[G.plus, 0.4], [G.dash, 0.3], [G.bar, 0.3]] },
      sample: (n, emit, rng) => {
        const segs: Segment[] = [];
        for (const side of [-1, 1]) {
          for (const z of [-5.3, -3.75, -2.2]) {
            const x = side * 1.45;
            segs.push(...boxEdgeSegments([x - 0.24, 0.44, z - 0.24], [x + 0.24, 0.48, z + 0.24]));
            const bx = x + side * 0.24;
            segs.push(
              [[bx, 0.48, z - 0.24], [bx, 1.05, z - 0.24], G.bar],
              [[bx, 0.48, z + 0.24], [bx, 1.05, z + 0.24], G.bar],
              [[bx, 1.05, z - 0.24], [bx, 1.05, z + 0.24], G.dash],
              [[bx, 0.85, z - 0.24], [bx, 0.85, z + 0.24], G.dash],
            );
            for (const dz of [-0.22, 0.22]) for (const dx of [-0.22, 0.22]) segs.push([[x + dx, 0, z + dz], [x + dx, 0.44, z + dz], G.bar]);
          }
        }
        polyline(n, emit, rng, segs, 0.006);
      },
    },
    {
      // Table lamps and open books
      group: "core",
      weight: 11,
      style: { glyphs: [[G.o, 0.45], [G.star, 0.3], [G.colon, 0.25]] },
      sample: (n, emit, rng) => {
        const [stems, shades, books] = apportion(n, [0.6, 1.6, 1.2]);
        const [s1, s2] = apportion(stems, [1, 1]);
        const [h1, h2] = apportion(shades, [1, 1]);
        cylinder(s1, emit, rng, [0, tableTop, lampZs[0]], 0.02, 0.42, G.bar);
        cylinder(s2, emit, rng, [0, tableTop, lampZs[1]], 0.02, 0.42, G.bar);
        shadeOutline(h1, emit, rng, [0, tableTop + 0.36, lampZs[0]], 0.24, 0.1, 0.2, { ribs: 6, glyph: G.colon, rimGlyph: G.plus });
        shadeOutline(h2, emit, rng, [0, tableTop + 0.36, lampZs[1]], 0.24, 0.1, 0.2, { ribs: 6, glyph: G.colon, rimGlyph: G.plus });
        // open books: two tilted pages each
        const [b1, b2] = apportion(books, [1, 1]);
        for (const [cnt, z, x] of [[b1, -3.6, -0.45], [b2, -5.3, 0.4]] as const) {
          const [l, r] = apportion(cnt, [1, 1]);
          quad(l, emit, rng, [x - 0.26, tableTop + 0.05, z - 0.18], [0.26, -0.03, 0], [0, 0, 0.36], { rows: 5, glyph: () => G.dash });
          quad(r, emit, rng, [x, tableTop + 0.02, z - 0.18], [0.26, 0.03, 0], [0, 0, 0.36], { rows: 5, glyph: () => G.dash });
        }
      },
    },
    {
      // Pendant lamps above the table
      group: "core",
      weight: 6,
      style: { glyphs: [[G.plus, 1]] },
      sample: (n, emit, rng) => {
        const [cords, shades] = apportion(n, [0.6, 1.4]);
        polyline(
          cords,
          emit,
          rng,
          pendantZs.map((z): Segment => [[0, CEIL - 0.28, z], [0, 3.32, z], G.colon]),
          0.004,
        );
        // shallow outlined shades, lifted well above the table and the window sill
        const per = apportion(shades, [1, 1, 1]);
        pendantZs.forEach((z, i) =>
          shadeOutline(per[i], emit, rng, [0, 3.06, z], 0.36, 0.07, 0.26, { ribs: 10, glyph: G.colon, rimGlyph: G.plus }),
        );
      },
    },

    // ── ATMOSPHERE ─────────────────────────────────────────────────────────────
    {
      // Dust suspended in the light falling from the window
      group: "atmosphere",
      weight: 68,
      style: { glyphs: [[G.dot, 0.85], [G.colon, 0.15]], size: [0.6, 0.95], flex: 1.4 },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const s = rng();
          const cx = 0 + s * 0.6;
          const cy = 3.0 - s * 2.6;
          const cz = Z_FAR + 0.3 + s * 7.5;
          const w = 0.9 + s * 0.9;
          emit(cx + (rng() - 0.5) * 2 * w, cy + (rng() - 0.5) * 1.6 * (1 - s * 0.4), cz + (rng() - 0.5) * 0.8);
        }
      },
    },
    {
      group: "atmosphere",
      weight: 32,
      style: { glyphs: [[G.dot, 1]], size: [0.55, 0.8], flex: 1.6 },
      sample: (n, emit, rng) =>
        ellipsoid(n, emit, rng, [0, 2.4, -4.5], [3.6, 2.3, 6.5], 0.1),
    },
  ];
}

export const library: EnvironmentDefinition = {
  id: "library",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, libraryParts(seed));
  },
};
