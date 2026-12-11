/**
 * 60 dB · A busy restaurant.
 * Purdue: "Conversation in restaurant, office, background music — 60 dB";
 * NIDCD: normal conversation 60–70 dBA.
 * A cut-away dining room: bar and bottle shelves along the back wall, rows of
 * small tables, chairs pulled out, glasses and plates, pendants over each table,
 * a street window on the left. Many voices, none of them loud.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { circle, ellipsoid, polyline, quad, shadeOutline } from "@/scenes/particles/samplers";
import { mulberry32, randRange } from "@/utils/random";
import { boxSegs, chairSegs, placer, ringSegs, tableSegs, transform, type Segment } from "./kit";

const XL = -5.6;
const XR = 5.0;
const ZB = -5.2;
const ZF = 2.4;
const H = 3.3;

const TABLES: Vec3[] = [];
for (const z of [-2.6, -0.4, 1.5]) for (const x of [-3.1, -0.9, 1.3, 3.4]) TABLES.push([x + (z > 0 ? 0.5 : 0), 0, z]);

function restaurantParts(seed: number): Part[] {
  const rngLayout = mulberry32(seed + 3);
  const chairs: Segment[] = [];
  const settings: Array<[Vec3, number]> = []; // plate centres + glass offsets
  TABLES.forEach((t, i) => {
    const n = i % 3 === 0 ? 2 : 3;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + randRange(rngLayout, -0.3, 0.3) + i;
      const pull = randRange(rngLayout, 0.6, 0.85);
      const f = placer([t[0] + Math.sin(a) * pull, 0, t[2] + Math.cos(a) * pull], a + Math.PI);
      chairs.push(...transform(chairSegs(), f));
      settings.push([[t[0] + Math.sin(a) * 0.22, 0.76, t[2] + Math.cos(a) * 0.22], a]);
    }
  });
  const tables = TABLES.flatMap((t) => transform(tableSegs(0.78, 0), placer(t)));

  const barX: [number, number] = [-4.6, 0.8];
  const barZ = ZB + 1.3;

  return [
    // ── SURROUND ────────────────────────────────────────────────────────────
    {
      // Tiled floor: a grid of joints
      group: "surround",
      weight: 18,
      style: { glyphs: [[G.dot, 0.7], [G.colon, 0.3]], size: [0.65, 0.9] },
      sample: (n, emit, rng) => {
        const segs: Segment[] = [];
        for (let x = XL; x <= XR; x += 0.6) segs.push([[x, 0, ZB], [x, 0, ZF], G.dot]);
        for (let z = ZB; z <= ZF; z += 0.6) segs.push([[XL, 0, z], [XR, 0, z], G.dot]);
        polyline(n, emit, rng, segs, 0.004);
      },
    },
    {
      // Back and left walls: wainscot rail, panels, cornice
      group: "surround",
      weight: 12,
      style: { glyphs: [[G.dot, 0.8], [G.colon, 0.2]], size: [0.6, 0.8] },
      sample: (n, emit, rng) => {
        const [back, left, lines] = apportion(n, [1.2, 0.8, 1]);
        quad(back, emit, rng, [XL, 1.05, ZB - 0.02], [XR - XL, 0, 0], [0, H - 1.05, 0], { rows: 16, jitter: 0.004, accept: (u) => rng() < 1 - Math.pow(u, 6) });
        quad(left, emit, rng, [XL - 0.02, 1.05, ZB], [0, 0, ZF - ZB], [0, H - 1.05, 0], {
          rows: 16,
          jitter: 0.004,
          accept: (u, v) => {
            const z = ZB + u * (ZF - ZB);
            return !(z > -3.6 && z < 1.4 && v > 0.0 && v < 0.85); // street window
          },
        });
        const segs: Segment[] = [
          [[XL, 0, ZB], [XL, H, ZB], G.bar],
          [[XL, 1.0, ZB + 0.01], [XR - 0.4, 1.0, ZB + 0.01], G.dash],
          [[XL + 0.01, 1.0, ZB], [XL + 0.01, 1.0, ZF - 0.4], G.dash],
          [[XL, H, ZB + 0.01], [XR - 0.4, H, ZB + 0.01], G.dash],
          [[XL + 0.01, H, ZB], [XL + 0.01, H, ZF - 0.4], G.dash],
        ];
        for (let x = XL + 0.6; x < XR - 0.4; x += 1.2) segs.push([[x, 0.1, ZB + 0.01], [x, 0.9, ZB + 0.01], G.colon]);
        polyline(lines, emit, rng, segs, 0.004);
      },
    },
    {
      // Street window with lettering band on the left wall
      group: "surround",
      weight: 6,
      style: { glyphs: [[G.bar, 0.5], [G.dash, 0.5]] },
      sample: (n, emit, rng) => {
        const x = XL + 0.02;
        const segs: Segment[] = [
          [[x, 1.05, -3.6], [x, 3.05, -3.6], G.bar],
          [[x, 1.05, 1.4], [x, 3.05, 1.4], G.bar],
          [[x, 1.05, -3.6], [x, 1.05, 1.4], G.dash],
          [[x, 3.05, -3.6], [x, 3.05, 1.4], G.dash],
          [[x, 2.55, -3.6], [x, 2.55, 1.4], G.dash],
        ];
        for (const z of [-1.95, -0.3]) segs.push([[x, 1.05, z], [x, 3.05, z], G.bar]);
        polyline(n, emit, rng, segs, 0.004);
      },
    },
    {
      // Bar counter and stools
      group: "surround",
      weight: 10,
      style: { glyphs: [[G.dash, 0.6], [G.bar, 0.4]] },
      sample: (n, emit, rng) => {
        const [counter, front, stools] = apportion(n, [1.2, 1, 1]);
        polyline(counter, emit, rng, boxSegs([barX[0], 0, ZB + 0.6], [barX[1], 1.1, barZ]), 0.004);
        quad(front, emit, rng, [barX[0], 0.1, barZ], [barX[1] - barX[0], 0, 0], [0, 0.95, 0], { rows: 6, jitter: 0.004, glyph: () => G.bar });
        const segs: Segment[] = [];
        for (let x = barX[0] + 0.5; x < barX[1]; x += 0.9) {
          segs.push([[x, 0, barZ + 0.45], [x, 0.75, barZ + 0.45], G.bar], ...ringSegs([x, 0.75, barZ + 0.45], [1, 0, 0], [0, 0, 1], 0.19, 10, G.o), ...ringSegs([x, 0.25, barZ + 0.45], [1, 0, 0], [0, 0, 1], 0.14, 8, G.colon));
        }
        polyline(stools, emit, rng, segs, 0.003);
      },
    },
    {
      // Back-bar shelves lined with bottles
      group: "surround",
      weight: 14,
      style: { glyphs: [[G.bar, 0.7], [G.o, 0.3]], size: [0.8, 1.0] },
      sample: (n, emit, rng) => {
        const [shelves, bottles] = apportion(n, [0.6, 1.6]);
        const levels = [1.45, 1.95, 2.45];
        polyline(shelves, emit, rng, levels.map((y): Segment => [[barX[0], y, ZB + 0.08], [barX[1], y, ZB + 0.08], G.dash]), 0.003);
        const segs: Segment[] = [];
        const br = mulberry32(seed + 5);
        for (const y of levels) {
          for (let x = barX[0] + 0.1; x < barX[1] - 0.1; x += randRange(br, 0.09, 0.2)) {
            const h = randRange(br, 0.22, 0.38);
            segs.push([[x, y, ZB + 0.15], [x, y + h, ZB + 0.15], G.bar], [[x, y + h, ZB + 0.15], [x, y + h + 0.08, ZB + 0.15], G.colon]);
          }
        }
        polyline(bottles, emit, rng, segs, 0.004);
      },
    },

    // ── CORE ────────────────────────────────────────────────────────────────
    {
      group: "core",
      weight: 28,
      style: { glyphs: [[G.dash, 0.6], [G.colon, 0.4]] },
      sample: (n, emit, rng) => {
        const [lines, tops] = apportion(n, [1.4, 1]);
        polyline(lines, emit, rng, tables, 0.004);
        const per = apportion(tops, TABLES.map(() => 1));
        TABLES.forEach((t, i) => {
          for (let k = 0; k < per[i]; k++) {
            const a = rng() * Math.PI * 2;
            const r = Math.sqrt(rng()) * 0.38;
            emit(t[0] + Math.cos(a) * r, 0.75, t[2] + Math.sin(a) * r, G.dot);
          }
        });
      },
    },
    {
      group: "core",
      weight: 36,
      style: { glyphs: [[G.bar, 0.5], [G.dash, 0.5]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, chairs, 0.004),
    },
    {
      // Plates and glasses on every table
      group: "core",
      weight: 12,
      style: { glyphs: [[G.o, 0.5], [G.colon, 0.5]] },
      sample: (n, emit, rng) => {
        const per = apportion(n, settings.map(() => 1));
        settings.forEach(([c, a], i) => {
          const [plate, glass] = apportion(per[i], [1.2, 1]);
          circle(plate, emit, rng, [c[0], c[1] + 0.01, c[2]], [1, 0, 0], [0, 0, 1], 0.12, G.colon);
          const g: Vec3 = [c[0] + Math.cos(a) * 0.18, c[1], c[2] - Math.sin(a) * 0.18];
          for (let k = 0; k < glass; k++) emit(g[0] + (rng() - 0.5) * 0.06, g[1] + rng() * 0.16, g[2] + (rng() - 0.5) * 0.06, k % 3 === 0 ? G.o : G.bar);
        });
      },
    },
    {
      // Pendant over every table
      group: "core",
      weight: 10,
      style: { glyphs: [[G.plus, 1]] },
      sample: (n, emit, rng) => {
        const [cords, shades] = apportion(n, [0.5, 1.5]);
        polyline(cords, emit, rng, TABLES.map((t): Segment => [[t[0], H, t[2]], [t[0], 2.15, t[2]], G.colon]), 0.003);
        const per = apportion(shades, TABLES.map(() => 1));
        TABLES.forEach((t, i) => shadeOutline(per[i], emit, rng, [t[0], 1.88, t[2]], 0.26, 0.06, 0.26, { ribs: 8, glyph: G.colon, rimGlyph: G.plus }));
      },
    },

    // ── ATMOSPHERE ──────────────────────────────────────────────────────────
    {
      // Steam over a few plates
      group: "atmosphere",
      weight: 30,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.4]], size: [0.5, 0.8], flex: 2 },
      sample: (n, emit, rng) => {
        const hot = settings.filter((_, i) => i % 4 === 1);
        for (let i = 0; i < n; i++) {
          const [c] = hot[i % hot.length];
          const t = Math.pow(rng(), 0.8);
          emit(c[0] + (rng() - 0.5) * 0.08 * (1 + t * 2) + Math.sin(t * 6) * 0.04, c[1] + 0.06 + t * 0.6, c[2] + (rng() - 0.5) * 0.08 * (1 + t * 2));
        }
      },
    },
    {
      // Warm, busy air under the pendants
      group: "atmosphere",
      weight: 70,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.6 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [-0.2, 1.7, -1.4], [5, 1.4, 3.6], 0.1),
    },
  ];
}

export const restaurant: EnvironmentDefinition = {
  id: "restaurant",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, restaurantParts(seed));
  },
};
