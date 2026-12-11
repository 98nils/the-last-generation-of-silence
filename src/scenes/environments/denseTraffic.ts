/**
 * 80 dB · Dense traffic.
 * Purdue: diesel truck at 40 mph, 50 ft — 84 dB; freight train at 15 m and
 * average factory — 80 dB; "possible damage in 8 h exposure".
 * A multi-lane road packed with cars and trucks, an overpass crossing above,
 * noise barriers and light masts. The street has become infrastructure.
 */
import type { EnvironmentDefinition } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid, polyline, quad } from "@/scenes/particles/samplers";
import { mulberry32, randRange } from "@/utils/random";
import { boxSegs, carSegs, dashes, lampPostSegs, placer, transform, truckSegs, type Segment } from "./kit";

const X0 = -8.5;
const X1 = 8.5;
const LANES = [-4.4, -1.4, 1.8]; // lane centres (z)
const BARRIER_Z = -6.4;
const DECK_Y = 5.4;

function trafficParts(seed: number): Part[] {
  const vr = mulberry32(seed + 13);
  const vehicles: Segment[] = [];
  LANES.forEach((z, li) => {
    const dir = li < 2 ? 0 : Math.PI; // two lanes one way, one the other
    let x = X0 + randRange(vr, 0, 2);
    while (x < X1 - 3) {
      const truck = vr() < 0.3;
      const L = truck ? 8.4 : randRange(vr, 3.9, 4.6);
      vehicles.push(...transform(truck ? truckSegs(L, 2.4) : carSegs(L, 1.8), placer([x + L / 2, 0, z + randRange(vr, -0.15, 0.15)], dir)));
      x += L + randRange(vr, 0.7, 1.4); // bumper to bumper
    }
  });
  const structure: Segment[] = [];
  // overpass deck crossing the road obliquely in the back
  for (const z of [-10.6, -8.6]) structure.push([[X0, DECK_Y, z], [X1, DECK_Y, z], G.dash], [[X0, DECK_Y + 1.1, z], [X1, DECK_Y + 1.1, z], G.dash]);
  for (let x = X0 + 2; x < X1; x += 6) structure.push(...boxSegs([x - 0.4, 0, -10.1], [x + 0.4, DECK_Y, -9.2]));
  // noise barrier panels
  for (let x = X0; x <= X1; x += 1.6) structure.push([[x, 0, BARRIER_Z], [x, 3.4, BARRIER_Z], G.bar]);
  structure.push([[X0, 3.4, BARRIER_Z], [X1, 3.4, BARRIER_Z], G.dash], [[X0, 1.2, BARRIER_Z], [X1, 1.2, BARRIER_Z], G.dash]);
  // light masts in the median
  for (const x of [-5, 4]) structure.push(...transform(lampPostSegs(6, 1.4), placer([x, 0, 0.2], -Math.PI / 2)), ...transform(lampPostSegs(6, 1.4), placer([x, 0, 0.2], Math.PI / 2)));
  return [
    // ── SURROUND ────────────────────────────────────────────────────────────
    {
      group: "surround",
      weight: 22,
      style: { glyphs: [[G.dash, 0.6], [G.dot, 0.4]] },
      sample: (n, emit, rng) => {
        const [surface, marks] = apportion(n, [1.3, 1]);
        quad(surface, emit, rng, [X0, 0, BARRIER_Z], [X1 - X0, 0, 0], [0, 0, 4.2 - BARRIER_Z], {
          rows: 22,
          jitter: 0.01,
          glyph: () => G.dot,
          accept: (u) => rng() < 1 - Math.pow(Math.abs(u - 0.5) * 2, 4),
        });
        const segs: Segment[] = [
          [[X0, 0.02, 0.05], [X1, 0.02, 0.05], G.dash],
          [[X0, 0.02, 0.35], [X1, 0.02, 0.35], G.dash],
          [[X0, 0.02, -6.0], [X1, 0.02, -6.0], G.dash],
          [[X0, 0.02, 3.4], [X1, 0.02, 3.4], G.dash],
          ...dashes([X0, 0.02, -2.9], [X1, 0.02, -2.9], 1.4, 1.4),
        ];
        polyline(marks, emit, rng, segs, 0.004);
      },
    },
    {
      group: "surround",
      weight: 34,
      style: { glyphs: [[G.bar, 0.5], [G.dash, 0.5]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, structure, 0.005),
    },
    {
      // Deck soffit and barrier texture
      group: "surround",
      weight: 6,
      style: { glyphs: [[G.dot, 0.8], [G.colon, 0.2]], size: [0.6, 0.85] },
      sample: (n, emit, rng) => {
        const [deck, wall] = apportion(n, [1, 1]);
        quad(deck, emit, rng, [X0, DECK_Y, -10.6], [X1 - X0, 0, 0], [0, 0, 2.0], { rows: 5, jitter: 0.01 });
        quad(wall, emit, rng, [X0, 0.1, BARRIER_Z], [X1 - X0, 0, 0], [0, 3.2, 0], { rows: 12, jitter: 0.006 });
      },
    },

    // ── CORE ────────────────────────────────────────────────────────────────
    {
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dash, 0.5], [G.bar, 0.3], [G.colon, 0.2]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, vehicles, 0.005),
    },

    // ── ATMOSPHERE ──────────────────────────────────────────────────────────
    {
      // Exhaust plumes and a low, dense haze
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 0.75], [G.colon, 0.25]], size: [0.55, 0.9], flex: 1.8 },
      sample: (n, emit, rng) => {
        const [haze, plumes] = apportion(n, [1.2, 1]);
        ellipsoid(haze, emit, rng, [0, 1.1, -1.2], [7.5, 1.1, 3.6], 0.1);
        for (let i = 0; i < plumes; i++) {
          const z = LANES[Math.floor(rng() * LANES.length)];
          const x = X0 + rng() * (X1 - X0);
          const t = rng();
          emit(x - t * 0.8, 0.35 + t * 1.8, z + (rng() - 0.5) * (0.4 + t));
        }
      },
    },
  ];
}

export const denseTraffic: EnvironmentDefinition = {
  id: "dense-traffic",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, trafficParts(seed));
  },
};
