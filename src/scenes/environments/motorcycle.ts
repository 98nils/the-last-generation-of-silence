/**
 * 90 dB · A motorcycle.
 * Purdue: motorcycle at 25 ft — 90 dB ("likely damage 8 hr exposure");
 * NIDCD: motorcycles and dirt bikes 80–110 dBA.
 * One machine, close up, engine running at the kerb in front of a garage
 * shutter; exhaust streams behind it. The first scene built around a single
 * source rather than a place.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid, polyline, quad } from "@/scenes/particles/samplers";
import { mulberry32 } from "@/utils/random";
import { boxSegs, dashes, lampPostSegs, placer, ringSegs, transform, type Segment } from "./kit";

const S = 2.1; // the bike is drawn large: it is the scene
const BIKE_ORIGIN: Vec3 = [0.4, 0, -0.6];
const BIKE_ANGLE = 0.22;
const KERB_Z = -2.6;
const WALL_Z = -5.2;

const sc = (p: Vec3): Vec3 => [p[0] * S, p[1] * S, p[2] * S];

/** Motorcycle in local space (metres before scaling), front at +x. */
function bikeSegs(): Segment[] {
  const r = 0.32;
  const segs: Segment[] = [];
  const wheel = (x: number) => {
    for (const z of [-0.09, -0.03, 0.03, 0.09]) segs.push(...ringSegs([x, r, z], [1, 0, 0], [0, 1, 0], r, 24, G.o));
    segs.push(...ringSegs([x, r, 0.08], [1, 0, 0], [0, 1, 0], r * 0.42, 12, G.colon));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      segs.push([[x, r, 0], [x + Math.cos(a) * r * 0.9, r + Math.sin(a) * r * 0.9, 0], G.colon]);
    }
  };
  wheel(-0.72);
  wheel(0.72);
  // frame
  const head: Vec3 = [0.42, 0.98, 0];
  segs.push(
    [[-0.72, r, 0], [-0.15, 0.4, 0], G.dash],
    [[-0.15, 0.4, 0], [-0.4, 0.8, 0], G.slash],
    [[-0.15, 0.4, 0], head, G.slash],
    [[-0.4, 0.8, 0], head, G.dash],
    [[-0.72, r, 0.05], [-0.4, 0.8, 0.05], G.slash],
  );
  // fork, bars, mirrors, headlight
  for (const z of [-0.1, 0.1]) segs.push([[head[0], head[1], z], [0.72, r, z], G.backslash]);
  segs.push(
    [[head[0], 1.02, 0], [0.34, 1.16, -0.36], G.dash],
    [[head[0], 1.02, 0], [0.34, 1.16, 0.36], G.dash],
    [[0.36, 1.16, -0.3], [0.4, 1.38, -0.33], G.bar],
    [[0.36, 1.16, 0.3], [0.4, 1.38, 0.33], G.bar],
    ...ringSegs([0.4, 1.4, -0.33], [1, 0, 0], [0, 0, 1], 0.05, 8, G.o),
    ...ringSegs([0.4, 1.4, 0.33], [1, 0, 0], [0, 0, 1], 0.05, 8, G.o),
    ...ringSegs([0.58, 0.95, 0], [0, 1, 0], [0, 0, 1], 0.1, 14, G.o),
  );
  // seat and tail
  segs.push(...boxSegs([-0.6, 0.8, -0.14], [-0.08, 0.88, 0.14]), [[-0.6, 0.86, 0], [-0.82, 0.92, 0], G.dash]);
  // engine block with cooling fins
  segs.push(...boxSegs([-0.12, 0.26, -0.17], [0.3, 0.68, 0.17]));
  for (let y = 0.34; y < 0.66; y += 0.06) segs.push([[-0.12, y, 0.18], [0.3, y, 0.18], G.dash], [[-0.12, y, -0.18], [0.3, y, -0.18], G.dash]);
  // exhaust: header pipe then a muffler
  segs.push([[0.22, 0.4, 0.18], [-0.2, 0.3, 0.22], G.dash]);
  for (let k = 0; k <= 4; k++) segs.push(...ringSegs([-0.25 - k * 0.15, 0.36, 0.24], [0, 1, 0], [0, 0, 1], 0.07, 10, G.colon));
  segs.push([[-0.25, 0.43, 0.24], [-0.88, 0.46, 0.24], G.dash], [[-0.25, 0.29, 0.24], [-0.88, 0.32, 0.24], G.dash]);
  // fenders
  for (const [x, a0, a1] of [[0.72, 0.2, 1.9], [-0.72, 1.2, 2.9]] as const) {
    for (let k = 0; k < 8; k++) {
      const a = a0 + ((a1 - a0) * k) / 8;
      const b = a0 + ((a1 - a0) * (k + 1)) / 8;
      segs.push([[x + Math.cos(a) * (r + 0.06), r + Math.sin(a) * (r + 0.06), 0], [x + Math.cos(b) * (r + 0.06), r + Math.sin(b) * (r + 0.06), 0], G.dash]);
    }
  }
  return segs;
}

function motorcycleParts(): Part[] {
  const place = placer(BIKE_ORIGIN, BIKE_ANGLE);
  const toWorld = (p: Vec3) => place(sc(p));
  const bike = transform(bikeSegs(), toWorld);
  const tank = toWorld([0.12, 0.93, 0]);
  const exhaustEnd = toWorld([-0.9, 0.4, 0.24]);
  const behind = place([-3, 0, 0]);
  const dir: Vec3 = [(behind[0] - BIKE_ORIGIN[0]) / 3, 0, (behind[2] - BIKE_ORIGIN[2]) / 3];

  return [
    // ── SURROUND ────────────────────────────────────────────────────────────
    {
      // Asphalt, lane line, kerb and pavement
      group: "surround",
      weight: 22,
      style: { glyphs: [[G.dot, 0.75], [G.colon, 0.25]], size: [0.65, 0.9] },
      sample: (n, emit, rng) => {
        const [road, marks, walk] = apportion(n, [1.4, 0.5, 0.8]);
        quad(road, emit, rng, [-8, 0, KERB_Z], [16, 0, 0], [0, 0, 6], { rows: 12, jitter: 0.012, accept: (u, v) => rng() < (1 - Math.pow(Math.abs(u - 0.5) * 2, 4)) * (1 - Math.pow(v, 3)) });
        polyline(marks, emit, rng, [[[-8, 0.03, KERB_Z], [8, 0.03, KERB_Z], G.dash], [[-8, 0.18, KERB_Z - 0.05], [8, 0.18, KERB_Z - 0.05], G.dash], ...dashes([-8, 0.02, 2.2], [8, 0.02, 2.2], 1.6, 1.2)]);
        quad(walk, emit, rng, [-8, 0.18, WALL_Z], [16, 0, 0], [0, 0, KERB_Z - WALL_Z], { rows: 5, jitter: 0.008, glyph: () => G.dash, accept: (u) => rng() < 1 - Math.pow(Math.abs(u - 0.5) * 2, 4) });
      },
    },
    {
      // Garage: roller shutter between brick piers, a lamp post
      group: "surround",
      weight: 34,
      style: { glyphs: [[G.dash, 0.8], [G.bar, 0.2]] },
      sample: (n, emit, rng) => {
        const [shutter, bricks, lines] = apportion(n, [1.2, 1.2, 0.7]);
        quad(shutter, emit, rng, [-3.2, 0.2, WALL_Z + 0.02], [5.6, 0, 0], [0, 3.6, 0], { rows: 26, jitter: 0.004, glyph: () => G.dash });
        quad(bricks, emit, rng, [-8, 0.2, WALL_Z], [16, 0, 0], [0, 5.0, 0], {
          rows: 30,
          jitter: 0.004,
          glyph: ({ u, v }) => (Math.floor(u * 80 + (Math.floor(v * 30) % 2) * 0.5) % 2 === 0 ? G.dash : G.dot),
          accept: (u, v) => {
            const x = -8 + u * 16;
            if (x > -3.3 && x < 2.5 && v < 0.72) return false;
            return rng() < 1 - Math.pow(Math.abs(u - 0.5) * 2, 3);
          },
        });
        polyline(lines, emit, rng, [
          ...boxSegs([-3.4, 0.2, WALL_Z], [2.6, 4.0, WALL_Z + 0.25]),
          ...transform(lampPostSegs(6, 1.5), placer([5.6, 0.18, KERB_Z - 0.4], -Math.PI / 2)),
        ], 0.004);
      },
    },

    // ── CORE ────────────────────────────────────────────────────────────────
    {
      group: "core",
      weight: 80,
      style: { glyphs: [[G.dash, 0.5], [G.colon, 0.3], [G.o, 0.2]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, bike, 0.006),
    },
    {
      // Fuel tank and seat volume
      group: "core",
      weight: 16,
      style: { glyphs: [[G.plus, 0.5], [G.o, 0.2], [G.colon, 0.3]] },
      sample: (n, emit, rng) => {
        const [t, seat] = apportion(n, [1.4, 0.8]);
        ellipsoid(t, emit, rng, tank, [0.3 * S, 0.11 * S, 0.17 * S], 0.85);
        ellipsoid(seat, emit, rng, toWorld([-0.34, 0.87, 0]), [0.27 * S, 0.04 * S, 0.13 * S], 0.9);
      },
    },

    // ── ATMOSPHERE ──────────────────────────────────────────────────────────
    {
      // Exhaust streaming behind the bike
      group: "atmosphere",
      weight: 70,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.3], [G.dash, 0.1]], size: [0.55, 0.95], flex: 2 },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const t = Math.pow(rng(), 0.75);
          const spread = 0.08 + t * 1.1;
          emit(exhaustEnd[0] + dir[0] * t * 5 + (rng() - 0.5) * spread, exhaustEnd[1] + t * 0.9 + (rng() - 0.5) * spread * 0.6, exhaustEnd[2] + dir[2] * t * 5 + (rng() - 0.5) * spread);
        }
      },
    },
    {
      group: "atmosphere",
      weight: 30,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.5 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [0, 1.6, -1.5], [5.5, 1.4, 2.8], 0.1),
    },
  ];
}

export const motorcycle: EnvironmentDefinition = {
  id: "motorcycle",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, motorcycleParts());
  },
};
