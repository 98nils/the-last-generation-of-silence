/**
 * 100 dB · A concert.
 * NIDCD: concerts, sporting events, music through headphones at maximum
 * volume — 94–110 dBA. Purdue: 100 dB — "8 times as loud as 70 dB; serious
 * damage possible in 8 hr exposure".
 * A stage under a lighting truss, line arrays hanging either side, sub stacks,
 * amps and a drum kit; a crowd in front; beams cutting through haze.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid, polyline, quad } from "@/scenes/particles/samplers";
import { mulberry32, randRange, gaussian } from "@/utils/random";
import { boxSegs, ringSegs, type Segment } from "./kit";

const DECK_Y = 1.4;
const STAGE_Z: [number, number] = [-9.5, -4.2];
const STAGE_X = 7.2;
const TRUSS_Y = 7.6;
const TRUSS_Z = -4.6;

function trussSegs(): Segment[] {
  const segs: Segment[] = [];
  const x0 = -STAGE_X - 0.6;
  const x1 = STAGE_X + 0.6;
  for (const y of [TRUSS_Y, TRUSS_Y + 0.45]) segs.push([[x0, y, TRUSS_Z], [x1, y, TRUSS_Z], G.dash]);
  for (let x = x0; x < x1 - 0.01; x += 0.45) segs.push([[x, TRUSS_Y, TRUSS_Z], [x + 0.45, TRUSS_Y + 0.45, TRUSS_Z], G.slash]);
  for (const x of [x0, x1]) {
    for (const dx of [-0.22, 0.22]) segs.push([[x + dx, 0, TRUSS_Z], [x + dx, TRUSS_Y + 0.45, TRUSS_Z], G.bar]);
    for (let y = 0; y < TRUSS_Y; y += 0.45) segs.push([[x - 0.22, y, TRUSS_Z], [x + 0.22, y + 0.45, TRUSS_Z], G.backslash]);
  }
  return segs;
}

function speakerSegs(): Segment[] {
  const segs: Segment[] = [];
  // line arrays: a J-curve of boxes
  for (const side of [-1, 1]) {
    const x = side * (STAGE_X - 0.8);
    let y = TRUSS_Y - 0.2;
    for (let k = 0; k < 9; k++) {
      const tilt = Math.min(0.5, k * 0.06);
      const z = TRUSS_Z + 0.3 + Math.sin(tilt) * 0.5;
      segs.push(...boxSegs([x - 0.65, y - 0.38, z - 0.35], [x + 0.65, y, z + 0.35]));
      segs.push([[x - 0.55, y - 0.19, z + 0.36], [x + 0.55, y - 0.19, z + 0.36], G.colon]);
      y -= 0.4;
    }
    // sub stacks on the floor, in front of the stage
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const sx = side * (STAGE_X - 1.4) + (i - 0.5) * 1.1;
        segs.push(...boxSegs([sx - 0.52, j * 0.85, -3.7], [sx + 0.52, j * 0.85 + 0.82, -2.9]));
        segs.push(...ringSegs([sx, j * 0.85 + 0.41, -2.89], [1, 0, 0], [0, 1, 0], 0.3, 14, G.o));
      }
    }
  }
  return segs;
}

function backlineSegs(): Segment[] {
  const segs: Segment[] = [];
  const y = DECK_Y;
  // drum riser and kit
  const dz = -7.4;
  const ry = y + 0.4;
  segs.push(...boxSegs([-1.6, y, dz - 1.2], [1.6, ry, dz + 1.2]));
  segs.push(...ringSegs([0, ry + 0.38, dz + 0.4], [1, 0, 0], [0, 1, 0], 0.38, 18, G.o), ...ringSegs([0, ry + 0.38, dz + 0.2], [1, 0, 0], [0, 1, 0], 0.38, 18, G.o));
  for (const [x, h, r] of [[-0.45, 0.85, 0.17], [0.45, 0.85, 0.17], [0.85, 0.55, 0.22], [-0.8, 0.6, 0.15]] as const) {
    segs.push(...ringSegs([x, ry + h, dz + 0.1], [1, 0, 0], [0, 0, 1], r, 12, G.o), [[x, ry, dz + 0.1], [x, ry + h, dz + 0.1], G.bar]);
  }
  for (const [x, h, r] of [[-1.15, 1.35, 0.34], [1.2, 1.45, 0.38], [0.6, 1.6, 0.3]] as const) {
    segs.push(...ringSegs([x, ry + h, dz - 0.2], [1, 0, 0], [0, 0, 1], r, 16, G.dash), [[x, ry, dz - 0.2], [x, ry + h, dz - 0.2], G.bar]);
  }
  // amp stacks
  for (const x of [-3.6, 3.6]) {
    segs.push(...boxSegs([x - 0.45, y, -7.6], [x + 0.45, y + 0.9, -7.1]), ...boxSegs([x - 0.45, y + 0.9, -7.6], [x + 0.45, y + 1.8, -7.1]), ...boxSegs([x - 0.45, y + 1.8, -7.6], [x + 0.45, y + 2.2, -7.1]));
  }
  // mic stands at the front edge
  for (const x of [-2.6, 0, 2.6]) segs.push([[x, y, -4.9], [x, y + 1.55, -4.9], G.bar], [[x, y + 1.55, -4.9], [x + 0.15, y + 1.62, -4.6], G.dash], [[x - 0.25, y, -4.9], [x + 0.25, y, -4.9], G.dash]);
  return segs;
}

function concertParts(seed: number): Part[] {
  const cr = mulberry32(seed + 21);
  const people: Array<{ p: Vec3; arms: boolean }> = [];
  for (let z = -2.4; z < 5.5; z += 0.62) {
    for (let x = -8.5; x < 8.5; x += 0.58) {
      if (cr() < 0.12) continue;
      people.push({ p: [x + gaussian(cr, 0, 0.12), randRange(cr, 1.5, 1.8), z + gaussian(cr, 0, 0.12)], arms: cr() < 0.22 });
    }
  }
  const beams: Array<[Vec3, Vec3]> = [];
  for (let k = 0; k < 7; k++) {
    const x = -5.4 + k * 1.8;
    beams.push([[x, TRUSS_Y, TRUSS_Z], [x + (k % 2 ? 2.5 : -2.5), 0.5, k % 3 === 0 ? 2 : -1]]);
  }
  return [
    // ── SURROUND ────────────────────────────────────────────────────────────
    {
      // Stage deck, front skirt, LED wall
      group: "surround",
      weight: 22,
      style: { glyphs: [[G.dash, 0.6], [G.dot, 0.4]], size: [0.7, 0.95] },
      sample: (n, emit, rng) => {
        const [deck, edges, screen] = apportion(n, [1, 0.7, 1.4]);
        quad(deck, emit, rng, [-STAGE_X, DECK_Y, STAGE_Z[0]], [2 * STAGE_X, 0, 0], [0, 0, STAGE_Z[1] - STAGE_Z[0]], { rows: 9, jitter: 0.006, glyph: () => G.dash });
        polyline(edges, emit, rng, boxSegs([-STAGE_X, 0, STAGE_Z[0]], [STAGE_X, DECK_Y, STAGE_Z[1]]), 0.004);
        quad(screen, emit, rng, [-5, DECK_Y + 1.2, STAGE_Z[0] + 0.05], [10, 0, 0], [0, 4.6, 0], { rows: 28, jitter: 0.003, glyph: ({ u }) => (Math.floor(u * 60) % 3 === 0 ? G.colon : G.dot) });
      },
    },
    {
      group: "surround",
      weight: 18,
      style: { glyphs: [[G.dash, 0.5], [G.slash, 0.5]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, trussSegs(), 0.004),
    },
    {
      // The crowd: heads, shoulders, some raised arms
      group: "surround",
      weight: 46,
      style: { glyphs: [[G.o, 0.6], [G.dot, 0.4]], flex: 0.4 },
      sample: (n, emit, rng) => {
        const per = apportion(n, people.map((q) => (q.arms ? 1.6 : 1)));
        people.forEach((q, i) => {
          const [head, body, arms] = apportion(per[i], q.arms ? [1, 0.8, 1] : [1, 0.8, 0]);
          ellipsoid(head, emit, rng, q.p, [0.11, 0.13, 0.11], 0.9, G.o);
          for (let k = 0; k < body; k++) emit(q.p[0] + (rng() - 0.5) * 0.5, q.p[1] - 0.28 - rng() * 0.08, q.p[2] + (rng() - 0.5) * 0.12, G.dash);
          for (let k = 0; k < arms; k++) {
            const side = k % 2 ? 1 : -1;
            const t = rng();
            emit(q.p[0] + side * (0.22 + t * 0.15), q.p[1] - 0.25 + t * 0.85, q.p[2], side > 0 ? G.slash : G.backslash);
          }
        });
      },
    },

    // ── CORE ────────────────────────────────────────────────────────────────
    {
      group: "core",
      weight: 60,
      style: { glyphs: [[G.dash, 0.6], [G.bar, 0.4]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, speakerSegs(), 0.004),
    },
    {
      group: "core",
      weight: 40,
      style: { glyphs: [[G.o, 0.4], [G.dash, 0.6]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, backlineSegs(), 0.004),
    },

    // ── ATMOSPHERE ──────────────────────────────────────────────────────────
    {
      // Beams from the truss through the haze
      group: "atmosphere",
      weight: 60,
      style: { glyphs: [[G.dot, 0.7], [G.colon, 0.3]], size: [0.55, 0.9], flex: 1.2 },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const [a, b] = beams[i % beams.length];
          const t = rng();
          const w = 0.05 + t * 0.6;
          emit(a[0] + (b[0] - a[0]) * t + (rng() - 0.5) * w, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + (rng() - 0.5) * w);
        }
      },
    },
    {
      group: "atmosphere",
      weight: 40,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.6 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [0, 4, -3], [9, 3, 5], 0.1),
    },
  ];
}

export const concert: EnvironmentDefinition = {
  id: "concert",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, concertParts(seed));
  },
};
