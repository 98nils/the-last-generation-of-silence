/**
 * 40 dB · A quiet home in the city.
 * A living room drawn as a cut-away set (back and left walls only): a sofa
 * under a wide window, the city reduced to lit windows beyond the glass, a
 * kitchenette with a fridge, shelves, a wall clock, a cup still steaming.
 *
 * Purdue's table places the lowest limit of urban ambient sound around 40 dB;
 * this is the room where the city becomes a background.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { boxEdgeSegments, circle, cylinder, ellipsoid, polyline, quad, rectOutline, shadeOutline } from "@/scenes/particles/samplers";
import { mulberry32, randRange, weightedPick, type Rng } from "@/utils/random";
import { placer, seatSegments, transform, type Segment } from "./kit";


const XL = -4.6; // left wall
const XR = 4.2; // floor ends (open side)
const ZB = -4.2; // back wall
const ZF = 2.6; // floor ends (open front)
const H = 2.8; // ceiling

// window in the back wall
const WX0 = -0.9;
const WX1 = 2.2;
const WY0 = 0.95;
const WY1 = 2.45;

// door in the left wall (z range) and shelving
const DOOR: [number, number] = [1.2, 2.1];
const SHELF_Z: [number, number] = [-2.9, -0.55];

/**
 * Viewpoint the city is "projected" for: skyline points are kept only where the
 * line of sight from here crosses the window opening. Chapter keyframes use it
 * as the 40 dB camera so the view through the glass stays consistent.
 */
export const HOME_VIEW: Vec3 = [6.6, 3.4, 10.2];

/** Book spines on a shelf run, in the plane x = face, running along z. */
function bookRow(rng: Rng, face: number, z0: number, z1: number, base: number): Segment[] {
  const segs: Segment[] = [];
  let z = z0 + 0.05;
  while (z < z1 - 0.06) {
    const w = randRange(rng, 0.05, 0.11);
    if (rng() < 0.12) {
      z += w * randRange(rng, 2, 5);
      continue;
    }
    const h = randRange(rng, 0.22, 0.34);
    const lean = rng() < 0.06 ? randRange(rng, 0.06, 0.12) : 0;
    const g = lean ? G.slash : weightedPick(rng, [[G.bar, 0.75], [G.colon, 0.25]] as const);
    segs.push([[face, base, z + w / 2], [face, base + h, z + w / 2 + lean], g]);
    z += w + 0.01;
  }
  return segs;
}

/** Lit windows and outlines of buildings, kept only where seen through the glass. */
function sampleCity(n: number, emit: (x: number, y: number, z: number, g?: number) => void, rng: Rng) {
  const zc = ZB - 3.2;
  const buildings: Array<{ x0: number; x1: number; top: number; z: number }> = [];
  for (let x = -7; x < 10; ) {
    const w = randRange(rng, 0.7, 1.8);
    buildings.push({ x0: x, x1: x + w, top: randRange(rng, 1.6, 4.4), z: zc - rng() * 2.2 });
    x += w + randRange(rng, 0.05, 0.35);
  }
  const seen = (x: number, y: number, z: number) => {
    const t = (ZB - HOME_VIEW[2]) / (z - HOME_VIEW[2]);
    const hx = HOME_VIEW[0] + (x - HOME_VIEW[0]) * t;
    const hy = HOME_VIEW[1] + (y - HOME_VIEW[1]) * t;
    return hx > WX0 + 0.08 && hx < WX1 - 0.08 && hy > WY0 + 0.08 && hy < WY1 - 0.08;
  };
  let guard = 0;
  for (let i = 0; i < n && guard < n * 400; guard++) {
    const b = buildings[Math.floor(rng() * buildings.length)];
    const r = rng();
    let x: number;
    let y: number;
    let g: number;
    if (r < 0.22) {
      // vertical edges
      x = rng() < 0.5 ? b.x0 : b.x1;
      y = -2 + rng() * (b.top + 2);
      g = G.bar;
    } else if (r < 0.34) {
      // roof line
      x = b.x0 + rng() * (b.x1 - b.x0);
      y = b.top;
      g = G.dash;
    } else {
      // window grid: a quiet evening, only some are lit
      const cols = Math.max(2, Math.round((b.x1 - b.x0) / 0.22));
      const cx = Math.floor(rng() * cols);
      const floors = Math.round((b.top + 2) / 0.32);
      const fy = Math.floor(rng() * floors);
      const lit = Math.abs(cx * 7 + fy * 13 + Math.round(b.x0 * 10)) % 5 < 2;
      if (!lit) continue;
      // each lit window is a small patch, not a single point
      const cw = (b.x1 - b.x0) / cols;
      x = b.x0 + (cx + 0.2 + rng() * 0.6) * cw;
      y = -2 + (fy + 0.25 + rng() * 0.5) * 0.32;
      g = rng() < 0.55 ? G.dot : G.colon;
    }
    if (y > b.top || !seen(x, y, b.z)) continue;
    emit(x, y, b.z, g);
    i++;
  }
}

function homeParts(seed: number): Part[] {
  const bookRng = mulberry32(seed + 11);
  const shelfFace = XL + 0.34;
  const shelfLevels = [0.08, 0.5, 0.92, 1.34, 1.76];
  const books = shelfLevels.slice(0, -1).flatMap((y) => bookRow(bookRng, shelfFace - 0.04, SHELF_Z[0], SHELF_Z[1], y + 0.02));

  const sofa = transform(seatSegments(2.5, 0.92), placer([0.65, 0, ZB + 0.1]));
  const armchair = transform(seatSegments(0.98, 0.86), placer([3.05, 0, -1.55], -Math.PI / 2 + 0.35));
  const tableTop = 0.42;
  const cup: Vec3 = [0.35, tableTop, -2.05];

  // soft edges where the cut-away room meets the page
  const fadeOpen = (rng: Rng, along: number) => rng() < 1 - Math.pow(Math.max(0, along - 0.72) / 0.28, 1.4);

  return [
    // ── SURROUND: the architecture the library's shelves and hall become ─────
    {
      // Floorboards running towards the window
      group: "surround",
      weight: 18,
      style: { glyphs: [[G.dot, 0.72], [G.colon, 0.18], [G.dash, 0.1]], size: [0.7, 0.95] },
      sample: (n, emit, rng) =>
        quad(n, emit, rng, [XL, 0, ZB], [0, 0, ZF - ZB], [XR - XL, 0, 0], {
          rows: 30,
          jitter: 0.006,
          accept: (u, v) => fadeOpen(rng, u) && fadeOpen(rng, v),
        }),
    },
    {
      // Back wall: a faint vertical stripe, carved for the window and kitchen
      group: "surround",
      weight: 9,
      style: { glyphs: [[G.dot, 0.85], [G.colon, 0.15]], size: [0.6, 0.8] },
      sample: (n, emit, rng) =>
        quad(n, emit, rng, [XL, 0, ZB - 0.02], [0, H, 0], [XR - XL, 0, 0], {
          rows: 38,
          jitter: 0.004,
          accept: (u, v) => {
            const x = XL + v * (XR - XL);
            const y = u * H;
            if (x > WX0 - 0.45 && x < WX1 + 0.45 && y > WY0 - 0.1 && y < WY1 + 0.25) return false; // window + curtains
            if (x < -2.0 && (y < 0.95 || (y > 1.45 && y < 2.22))) return false; // kitchen units
            return fadeOpen(rng, v);
          },
        }),
    },
    {
      // Left wall stripe, carved for the door and the shelving
      group: "surround",
      weight: 7,
      style: { glyphs: [[G.dot, 0.85], [G.colon, 0.15]], size: [0.6, 0.8] },
      sample: (n, emit, rng) =>
        quad(n, emit, rng, [XL - 0.02, 0, ZB], [0, H, 0], [0, 0, ZF - ZB], {
          rows: 30,
          jitter: 0.004,
          accept: (u, v) => {
            const z = ZB + v * (ZF - ZB);
            const y = u * H;
            if (z > DOOR[0] - 0.05 && z < DOOR[1] + 0.05 && y < 2.15) return false;
            if (z > SHELF_Z[0] && z < SHELF_Z[1] && y < 1.85) return false;
            return fadeOpen(rng, v);
          },
        }),
    },
    {
      // Corner, skirting, cornice, door frame
      group: "surround",
      weight: 6,
      style: { glyphs: [[G.dash, 1]] },
      sample: (n, emit, rng) =>
        polyline(n, emit, rng, [
          [[XL, 0, ZB], [XL, H, ZB], G.bar],
          [[XL, 0.08, ZB + 0.01], [XR - 0.6, 0.08, ZB + 0.01]],
          [[XL + 0.01, 0.08, ZB], [XL + 0.01, 0.08, ZF - 0.6]],
          [[XL, H, ZB + 0.01], [XR - 0.6, H, ZB + 0.01]],
          [[XL + 0.01, H, ZB], [XL + 0.01, H, ZF - 0.6]],
          [[XL + 0.02, 0, DOOR[0]], [XL + 0.02, 2.12, DOOR[0]], G.bar],
          [[XL + 0.02, 0, DOOR[1]], [XL + 0.02, 2.12, DOOR[1]], G.bar],
          [[XL + 0.02, 2.12, DOOR[0]], [XL + 0.02, 2.12, DOOR[1]]],
        ], 0.005),
    },
    {
      // The city beyond the glass
      group: "surround",
      weight: 17,
      style: { glyphs: [[G.dot, 1]], size: [0.7, 0.95] },
      sample: (n, emit, rng) => sampleCity(n, emit, rng),
    },
    {
      // Kitchenette: base units, worktop, wall cupboards
      group: "surround",
      weight: 6,
      style: { glyphs: [[G.dash, 0.6], [G.bar, 0.4]] },
      sample: (n, emit, rng) => {
        const x0 = -3.82;
        const x1 = -2.05;
        const segs: Segment[] = [
          ...boxEdgeSegments([x0, 0.08, ZB], [x1, 0.9, ZB + 0.6]),
          ...boxEdgeSegments([x0, 1.48, ZB], [x1, 2.2, ZB + 0.34]),
          [[x0, 0.94, ZB + 0.62], [x1, 0.94, ZB + 0.62], G.dash],
        ];
        for (const x of [-3.23, -2.64]) {
          segs.push([[x, 0.1, ZB + 0.6], [x, 0.88, ZB + 0.6], G.bar], [[x, 1.5, ZB + 0.34], [x, 2.18, ZB + 0.34], G.bar]);
        }
        for (const x of [-3.5, -2.9, -2.35]) segs.push([[x - 0.08, 0.78, ZB + 0.62], [x + 0.08, 0.78, ZB + 0.62], G.dash]);
        polyline(n, emit, rng, segs, 0.005);
      },
    },
    {
      // Shelving frame on the left wall
      group: "surround",
      weight: 4,
      style: { glyphs: [[G.dash, 1]] },
      sample: (n, emit, rng) => {
        const segs: Segment[] = shelfLevels.map((y): Segment => [[shelfFace, y, SHELF_Z[0]], [shelfFace, y, SHELF_Z[1]], G.dash]);
        for (const z of [SHELF_Z[0], (SHELF_Z[0] + SHELF_Z[1]) / 2, SHELF_Z[1]]) {
          segs.push([[shelfFace, 0, z], [shelfFace, 1.78, z], G.bar], [[XL, 1.78, z], [shelfFace, 1.78, z], G.dash]);
        }
        polyline(n, emit, rng, segs, 0.004);
      },
    },
    {
      group: "surround",
      weight: 11,
      style: { glyphs: [[G.bar, 1]], size: [0.8, 1.05] },
      sample: (n, emit, rng) => polyline(n, emit, rng, books, 0.004),
    },
    {
      // Rug under the coffee table, with a fringe
      group: "surround",
      weight: 4,
      style: { glyphs: [[G.colon, 0.5], [G.dash, 0.5]] },
      sample: (n, emit, rng) => {
        const [edge, inner, fringe] = apportion(n, [1.2, 0.8, 0.5]);
        rectOutline(edge, emit, rng, [-0.75, 0.015, -3.05], [3.0, 0, 0], [0, 0, 2.05]);
        rectOutline(inner, emit, rng, [-0.5, 0.015, -2.85], [2.5, 0, 0], [0, 0, 1.65]);
        for (let i = 0; i < fringe; i++) {
          const x = -0.75 + rng() * 3.0;
          const z = rng() < 0.5 ? -3.05 - rng() * 0.08 : -1.0 + rng() * 0.08;
          emit(x, 0.015, z, G.bar);
        }
      },
    },
    {
      // Curtains: gathered folds either side of the window
      group: "surround",
      weight: 7,
      style: { glyphs: [[G.bar, 0.7], [G.colon, 0.3]], flex: 0.35 },
      sample: (n, emit, rng) => {
        const [rod, left, right] = apportion(n, [0.6, 1, 1]);
        polyline(rod, emit, rng, [[[WX0 - 0.55, WY1 + 0.15, ZB + 0.14], [WX1 + 0.55, WY1 + 0.15, ZB + 0.14], G.dash]], 0.004);
        for (const [cnt, x0, x1] of [[left, WX0 - 0.5, WX0 - 0.08], [right, WX1 + 0.08, WX1 + 0.5]] as const) {
          for (let i = 0; i < cnt; i++) {
            const u = rng();
            const fold = Math.round(u * 6) / 6; // vertical pleats
            const y = 0.05 + rng() * (WY1 + 0.1);
            const x = x0 + fold * (x1 - x0);
            emit(x, y, ZB + 0.1 + Math.sin(fold * Math.PI * 6) * 0.04, rng() < 0.85 ? G.bar : G.colon);
          }
        }
      },
    },

    // ── CORE: the furniture the library's table, chairs and window become ────
    {
      // Window: frame, casements, transom, sill
      group: "core",
      weight: 13,
      style: { glyphs: [[G.plus, 0.55], [G.colon, 0.45]], size: [0.9, 1.1] },
      sample: (n, emit, rng) => {
        const z = ZB + 0.04;
        const mid = (WX0 + WX1) / 2;
        const transom = WY1 - 0.42;
        polyline(n, emit, rng, [
          ...boxEdgeSegments([WX0, WY0, z - 0.04], [WX1, WY1, z + 0.04]).map(([a, b]): Segment => [a, b, a[1] === b[1] ? G.dash : G.bar]),
          [[WX0 + 0.07, WY0 + 0.07, z], [WX1 - 0.07, WY0 + 0.07, z], G.dash],
          [[WX0 + 0.07, WY1 - 0.07, z], [WX1 - 0.07, WY1 - 0.07, z], G.dash],
          [[mid, WY0, z], [mid, transom, z], G.bar],
          [[WX0, transom, z], [WX1, transom, z], G.dash],
          [[WX0 - 0.1, WY0 - 0.03, z + 0.16], [WX1 + 0.1, WY0 - 0.03, z + 0.16], G.dash],
          [[WX0 - 0.1, WY0 - 0.03, z + 0.16], [WX0 - 0.1, WY0 - 0.03, z], G.dash],
          [[WX1 + 0.1, WY0 - 0.03, z + 0.16], [WX1 + 0.1, WY0 - 0.03, z], G.dash],
        ], 0.005);
      },
    },
    {
      group: "core",
      weight: 24,
      style: { glyphs: [[G.dash, 0.45], [G.plus, 0.3], [G.colon, 0.25]] },
      sample: (n, emit, rng) => {
        const [lines, fabric] = apportion(n, [3, 1]);
        polyline(lines, emit, rng, sofa, 0.006);
        // a soft texture on the seat and back cushions
        quad(fabric, emit, rng, [-0.38, 0.46, ZB + 0.34], [2.06, 0, 0], [0, 0, 0.64], { rows: 5, jitter: 0.008, glyph: () => G.colon });
      },
    },
    {
      group: "core",
      weight: 11,
      style: { glyphs: [[G.dash, 0.45], [G.plus, 0.3], [G.colon, 0.25]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, armchair, 0.006),
    },
    {
      // Coffee table, a book, a cup
      group: "core",
      weight: 8,
      style: { glyphs: [[G.dash, 0.7], [G.colon, 0.3]] },
      sample: (n, emit, rng) => {
        const [top, legs, book, mug] = apportion(n, [1.6, 0.5, 0.5, 0.45]);
        quad(top, emit, rng, [0.0, tableTop, -2.4], [1.3, 0, 0], [0, 0, 0.66], { rows: 4, jitter: 0.004 });
        const legSegs: Segment[] = [];
        for (const x of [0.05, 1.25]) for (const z of [-2.35, -1.79]) legSegs.push([[x, 0, z], [x, tableTop, z], G.bar]);
        polyline(legs, emit, rng, legSegs, 0.004);
        rectOutline(book, emit, rng, [0.7, tableTop + 0.03, -2.25], [0.32, 0, 0.06], [-0.04, 0, 0.24], G.dash, G.dash);
        const [body, rim] = apportion(mug, [1, 0.6]);
        cylinder(body, emit, rng, cup, 0.045, 0.09, G.colon);
        circle(rim, emit, rng, [cup[0], cup[1] + 0.09, cup[2]], [1, 0, 0], [0, 0, 1], 0.045, G.o);
      },
    },
    {
      // Arc floor lamp leaning over the sofa
      group: "core",
      weight: 6,
      style: { glyphs: [[G.colon, 0.6], [G.plus, 0.4]] },
      sample: (n, emit, rng) => {
        const [base, pole, arc, shade] = apportion(n, [0.5, 0.8, 0.9, 1.3]);
        const foot: Vec3 = [2.62, 0.02, -3.45];
        const tip: Vec3 = [1.55, 1.98, -2.95];
        circle(base, emit, rng, foot, [1, 0, 0], [0, 0, 1], 0.17, G.colon);
        cylinder(pole, emit, rng, foot, 0.012, 1.7, G.bar);
        for (let i = 0; i < arc; i++) {
          const t = rng();
          const x = foot[0] + (tip[0] - foot[0]) * t;
          const z = foot[2] + (tip[2] - foot[2]) * t;
          const y = 1.72 + Math.sin(t * Math.PI) * 0.35 + (tip[1] - 1.72) * t;
          emit(x, y, z, G.colon);
        }
        shadeOutline(shade, emit, rng, [tip[0], tip[1] - 0.3, tip[2]], 0.21, 0.06, 0.26, { ribs: 8, glyph: G.colon, rimGlyph: G.plus });
      },
    },
    {
      // A potted plant by the window
      group: "core",
      weight: 9,
      style: { glyphs: [[G.star, 0.4], [G.o, 0.25], [G.plus, 0.35]], flex: 0.5 },
      sample: (n, emit, rng) => {
        const pot: Vec3 = [-1.62, 0, -3.62];
        const [potN, stems, leaves] = apportion(n, [0.9, 0.4, 2.2]);
        cylinder(potN, emit, rng, pot, 0.2, 0.42, G.bar);
        const crowns: Array<[Vec3, Vec3]> = [
          [[pot[0], 0.95, pot[2]], [0.32, 0.22, 0.3]],
          [[pot[0] + 0.18, 1.32, pot[2] + 0.1], [0.26, 0.18, 0.24]],
          [[pot[0] - 0.16, 1.22, pot[2] - 0.04], [0.24, 0.2, 0.22]],
          [[pot[0], 1.6, pot[2]], [0.2, 0.15, 0.2]],
        ];
        const per = apportion(leaves, [1.3, 1, 1, 0.7]);
        crowns.forEach(([c, r], i) => ellipsoid(per[i], emit, rng, c, r, 0.75));
        polyline(stems, emit, rng, crowns.map(([c]): Segment => [[pot[0], 0.42, pot[2]], c, G.bar]), 0.004);
      },
    },
    {
      // The fridge in the corner
      group: "core",
      weight: 7,
      style: { glyphs: [[G.bar, 0.5], [G.dash, 0.5]] },
      sample: (n, emit, rng) => {
        const [edges, face] = apportion(n, [2.4, 1]);
        const x0 = -4.55;
        const x1 = -3.88;
        const zf = ZB + 0.66;
        polyline(edges, emit, rng, [
          ...boxEdgeSegments([x0, 0.04, ZB], [x1, 1.86, zf]),
          [[x0, 1.22, zf], [x1, 1.22, zf], G.dash],
          [[x1 - 0.07, 1.3, zf + 0.02], [x1 - 0.07, 1.6, zf + 0.02], G.bar],
          [[x1 - 0.07, 0.75, zf + 0.02], [x1 - 0.07, 1.12, zf + 0.02], G.bar],
        ], 0.004);
        quad(face, emit, rng, [x0 + 0.04, 0.1, zf], [x1 - x0 - 0.08, 0, 0], [0, 1.7, 0], { rows: 14, jitter: 0.003, glyph: () => G.dot });
      },
    },
    {
      // A wall clock between the door and the shelves
      group: "core",
      weight: 3.5,
      style: { glyphs: [[G.plus, 1]] },
      sample: (n, emit, rng) => {
        const c: Vec3 = [XL + 0.03, 1.78, 0.45];
        const [face, ticks, hands] = apportion(n, [1.4, 0.6, 0.7]);
        circle(face, emit, rng, c, [0, 0, 1], [0, 1, 0], 0.2, G.plus);
        for (let i = 0; i < ticks; i++) {
          const a = (Math.floor(rng() * 12) / 12) * Math.PI * 2;
          const r = 0.15 + rng() * 0.03;
          emit(c[0], c[1] + Math.cos(a) * r, c[2] + Math.sin(a) * r, G.dot);
        }
        polyline(hands, emit, rng, [
          [c, [c[0], c[1] + 0.12, c[2] + 0.04], G.bar],
          [c, [c[0], c[1] - 0.03, c[2] + 0.09], G.dash],
        ]);
      },
    },

    // ── ATMOSPHERE ─────────────────────────────────────────────────────────────
    {
      // Steam from the cup — the one thing still moving
      group: "atmosphere",
      weight: 14,
      style: { glyphs: [[G.dot, 0.6], [G.colon, 0.25], [G.backslash, 0.15]], size: [0.55, 0.85], flex: 2 },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const t = Math.pow(rng(), 0.8);
          const sway = Math.sin(t * 7 + 1.3) * 0.05 * t;
          emit(cup[0] + sway + (rng() - 0.5) * 0.05 * (1 + t), cup[1] + 0.12 + t * 0.75, cup[2] + (rng() - 0.5) * 0.04 * (1 + t * 2));
        }
      },
    },
    {
      // Evening light from the window, dust drifting in it
      group: "atmosphere",
      weight: 50,
      style: { glyphs: [[G.dot, 0.88], [G.colon, 0.12]], size: [0.55, 0.9], flex: 1.3 },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const s = rng();
          const cx = (WX0 + WX1) / 2 + s * 0.5;
          const cy = 1.75 - s * 1.35;
          const cz = ZB + 0.3 + s * 3.4;
          const w = 0.9 + s * 0.6;
          emit(cx + (rng() - 0.5) * 2 * w, cy + (rng() - 0.5) * 1.1 * (1 - s * 0.4), cz + (rng() - 0.5) * 0.7);
        }
      },
    },
    {
      group: "atmosphere",
      weight: 36,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.5 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [-0.6, 1.4, -1.2], [3.8, 1.3, 3.2], 0.1),
    },
  ];
}

export const quietHome: EnvironmentDefinition = {
  id: "quiet-home",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, homeParts(seed));
  },
};
