/**
 * 70 dB · A city street.
 * Purdue: passenger car at 65 mph, 25 ft — 77 dB; freeway at 50 ft — 76 dB;
 * radio, TV, vacuum cleaner — 70 dB. NIDCD: ≤ 70 dBA unlikely to harm hearing.
 * A street running across the view: a row of tall buildings with shopfronts,
 * sidewalks, a zebra crossing, cars and a bus, lamp posts and a traffic light.
 */
import type { EnvironmentDefinition } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid, polyline, quad } from "@/scenes/particles/samplers";
import { mulberry32, randRange } from "@/utils/random";
import { busSegs, carSegs, dashes, facadeSegs, lampPostSegs, placer, trafficLightSegs, transform, type Segment } from "./kit";

const BUILD_Z = -5.8; // building fronts
const WALK_BACK = -4.1; // back kerb
const WALK_FRONT = 1.4; // front kerb
const X0 = -9.5;
const X1 = 9.5;

function streetParts(seed: number): Part[] {
  const br = mulberry32(seed + 9);
  const facades: Segment[] = [];
  const windows: Array<[number, number, number]> = [];
  for (let x = X0; x < X1; ) {
    const w = randRange(br, 3.0, 4.6);
    const h = randRange(br, 6.4, 9.6);
    const f = facadeSegs(x, Math.min(X1, x + w), BUILD_Z, 3, h, { floorH: 3.1, bay: 1.4, shop: true });
    facades.push(...f.segs);
    windows.push(...f.windows);
    x += w + 0.05;
  }
  const vehicles: Segment[] = [
    ...transform(carSegs(4.2, 1.8), placer([-5.6, 0, -2.8])),
    ...transform(carSegs(4.0, 1.75), placer([4.2, 0, -2.8])),
    ...transform(busSegs(8.6, 2.5), placer([0.4, 0, 0.0], Math.PI)),
    ...transform(carSegs(4.3, 1.8), placer([-6.4, 0, 0.1], Math.PI)),
  ];
  const furniture: Segment[] = [
    ...transform(lampPostSegs(5.6, 1.4), placer([-7.5, 0, WALK_FRONT + 0.6], -Math.PI / 2)),
    ...transform(lampPostSegs(5.6, 1.4), placer([3.5, 0, WALK_FRONT + 0.6], -Math.PI / 2)),
    ...transform(lampPostSegs(5.6, 1.4), placer([-2.5, 0, WALK_BACK - 0.5], Math.PI / 2)),
    ...transform(trafficLightSegs(3.2), placer([-3.6, 0, WALK_FRONT + 0.4])),
    ...transform(trafficLightSegs(3.2), placer([1.0, 0, WALK_BACK - 0.3], Math.PI)),
  ];
  return [
    // ── SURROUND ────────────────────────────────────────────────────────────
    {
      group: "surround",
      weight: 40,
      style: { glyphs: [[G.dash, 1]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, facades, 0.005),
    },
    {
      // Lit windows (about a third)
      group: "surround",
      weight: 10,
      style: { glyphs: [[G.colon, 0.5], [G.dot, 0.5]], size: [0.7, 0.95] },
      sample: (n, emit, rng) => {
        const lit = windows.filter((_, i) => (i * 7) % 3 === 0);
        for (let i = 0; i < n; i++) {
          const w = lit[Math.floor(rng() * lit.length)];
          emit(w[0] + (rng() - 0.5) * 0.6, w[1] + (rng() - 0.5) * 1.3, w[2] + 0.01);
        }
      },
    },
    {
      // Road, lanes, kerbs, zebra crossing
      group: "surround",
      weight: 22,
      style: { glyphs: [[G.dash, 0.6], [G.dot, 0.4]] },
      sample: (n, emit, rng) => {
        const [surface, marks, zebra] = apportion(n, [1, 1, 0.8]);
        quad(surface, emit, rng, [X0, 0, WALK_BACK], [X1 - X0, 0, 0], [0, 0, WALK_FRONT - WALK_BACK], {
          rows: 12,
          jitter: 0.01,
          glyph: () => G.dot,
          accept: (u) => rng() < 1 - Math.pow(Math.abs(u - 0.5) * 2, 4),
        });
        const mid = (WALK_BACK + WALK_FRONT) / 2;
        polyline(marks, emit, rng, [
          [[X0, 0.02, WALK_BACK], [X1, 0.02, WALK_BACK], G.dash],
          [[X0, 0.02, WALK_FRONT], [X1, 0.02, WALK_FRONT], G.dash],
          [[X0, 0.02, BUILD_Z + 0.1], [X1, 0.02, BUILD_Z + 0.1], G.dash],
          [[X0, 0.02, WALK_FRONT + 1.8], [X1, 0.02, WALK_FRONT + 1.8], G.dash],
          ...dashes([X0, 0.02, mid], [X1, 0.02, mid], 1.2, 1.0),
        ]);
        const segs: Segment[] = [];
        for (let z = WALK_BACK + 0.3; z < WALK_FRONT - 0.2; z += 0.55) segs.push([[-3.0, 0.02, z], [-1.6, 0.02, z], G.dash], [[-3.0, 0.02, z + 0.25], [-1.6, 0.02, z + 0.25], G.dash]);
        polyline(zebra, emit, rng, segs, 0.004);
      },
    },

    // ── CORE ────────────────────────────────────────────────────────────────
    {
      group: "core",
      weight: 80,
      style: { glyphs: [[G.dash, 0.5], [G.bar, 0.3], [G.colon, 0.2]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, vehicles, 0.005),
    },
    {
      group: "core",
      weight: 20,
      style: { glyphs: [[G.bar, 0.7], [G.dash, 0.3]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, furniture, 0.004),
    },

    // ── ATMOSPHERE ──────────────────────────────────────────────────────────
    {
      // Exhaust lingering at road level
      group: "atmosphere",
      weight: 55,
      style: { glyphs: [[G.dot, 0.8], [G.colon, 0.2]], size: [0.55, 0.85], flex: 1.6 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [0, 0.9, -1.4], [7.5, 0.9, 2.6], 0.1),
    },
    {
      group: "atmosphere",
      weight: 45,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.7], flex: 1.4 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [0, 4, -2.5], [7.5, 3, 3], 0.1),
    },
  ];
}

export const cityStreet: EnvironmentDefinition = {
  id: "city-street",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, streetParts(seed));
  },
};
