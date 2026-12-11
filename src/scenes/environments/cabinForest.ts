/**
 * 10–20 dB · A cabin in a forest.
 * Units are roughly metres. The cabin sits at the origin, its gable facing +z (camera side).
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Emit, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import {
  boxEdges,
  cone,
  cylinder,
  ellipsoid,
  groundDisc,
  polyline,
  quad,
  rectOutline,
  triangle,
} from "@/scenes/particles/samplers";
import { mulberry32, gaussian, type Rng } from "@/utils/random";

// Cabin dimensions
const W = 2.1; // half width (x)
const D = 1.6; // half depth (z)
const WALL_H = 2.2;
const RIDGE_H = 3.65;
const EAVE = 0.38; // roof overhang

interface Tree {
  x: number;
  z: number;
  h: number;
  kind: "conifer" | "round";
}

function plantTrees(rng: Rng): Tree[] {
  const trees: Tree[] = [];
  for (let tries = 0; trees.length < 15 && tries < 4000; tries++) {
    const a = rng() * Math.PI * 2;
    const r = 4.6 + Math.pow(rng(), 1.1) * 7.5;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 1.2;
    // keep a clearing in front of the cabin, towards the camera
    if (z > 1.2 && Math.abs(x) < 3.0 + (z - 1.2) * 0.6) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < 2.3)) continue;
    const h = 3.6 + rng() * 2.6 + r * 0.2;
    trees.push({ x, z, h, kind: rng() < 0.08 ? "round" : "conifer" });
  }
  return trees;
}

function sampleConifer(n: number, emit: Emit, rng: Rng, t: Tree) {
  const tiers = 4;
  const trunkN = Math.round(n * 0.07);
  cylinder(trunkN, emit, rng, [t.x, 0, t.z], 0.09, t.h * 0.32, G.bar);
  const radii = Array.from({ length: tiers }, (_, j) => t.h * 0.23 * (1 - j * 0.2));
  const counts = apportion(
    n - trunkN,
    radii.map((r) => r * r),
  );
  for (let j = 0; j < tiers; j++) {
    cone(counts[j], emit, rng, [t.x, t.h * (0.2 + j * 0.17), t.z], radii[j], t.h * 0.34, {
      fill: 0.05,
      jitter: 0.025,
      droop: 0.1,
      rimBias: 0.28,
    });
  }
}

function sampleRoundTree(n: number, emit: Emit, rng: Rng, t: Tree) {
  const trunkN = Math.round(n * 0.1);
  cylinder(trunkN, emit, rng, [t.x, 0, t.z], 0.1, t.h * 0.5, G.bar);
  const crown: Vec3 = [t.x, t.h * 0.68, t.z];
  const withO: Emit = (x, y, z) => emit(x, y, z, rng() < 0.35 ? G.o : undefined);
  ellipsoid(n - trunkN, withO, rng, crown, [t.h * 0.24, t.h * 0.26, t.h * 0.24], 0.65);
}

function cabinParts(): Part[] {
  const wallGlyphs = [[G.dash, 0.7], [G.colon, 0.12], [G.dot, 0.18]] as const;
  return [
    {
      // Log walls: horizontal courses, openings carved out for door and windows.
      group: "core",
      weight: 17,
      style: { glyphs: wallGlyphs, size: [0.85, 1.05] },
      sample: (n, emit, rng) => {
        const rows = 11;
        const [front, back, left, right] = apportion(n, [4.2, 4.2, 3.2, 3.2]);
        const frontOpen = (u: number, v: number) => {
          const door = u > 0.39 && u < 0.61 && v < 0.8;
          const win = (u > 0.09 && u < 0.27) || (u > 0.73 && u < 0.91);
          return !(door || (win && v > 0.42 && v < 0.74));
        };
        quad(front, emit, rng, [-W, 0, D], [2 * W, 0, 0], [0, WALL_H, 0], { rows, accept: frontOpen });
        quad(back, emit, rng, [-W, 0, -D], [2 * W, 0, 0], [0, WALL_H, 0], { rows });
        const sideOpen = (u: number, v: number) => !(u > 0.35 && u < 0.62 && v > 0.42 && v < 0.74);
        quad(left, emit, rng, [-W, 0, -D], [0, 0, 2 * D], [0, WALL_H, 0], { rows, accept: sideOpen });
        quad(right, emit, rng, [W, 0, -D], [0, 0, 2 * D], [0, WALL_H, 0], { rows });
      },
    },
    {
      // Protruding log ends at the four corners: the signature of a log cabin.
      group: "core",
      weight: 2.2,
      style: { glyphs: [[G.o, 1]], size: [0.95, 1.15] },
      sample: (n, emit, rng) => {
        const rows = 11;
        for (let i = 0; i < n; i++) {
          const sx = rng() < 0.5 ? -1 : 1;
          const sz = rng() < 0.5 ? -1 : 1;
          const k = Math.floor(rng() * rows);
          const y = ((k + 0.5) / rows) * WALL_H;
          const along = rng() < 0.5;
          const ext = 0.06 + rng() * 0.16;
          emit(sx * (W + (along ? ext : 0.02)), y, sz * (D + (along ? 0.02 : ext)));
        }
      },
    },
    {
      // Gables
      group: "core",
      weight: 4.5,
      style: { glyphs: [[G.colon, 0.45], [G.dot, 0.35], [G.dash, 0.2]] },
      sample: (n, emit, rng) => {
        const [a, b] = apportion(n, [1, 1]);
        triangle(a, emit, rng, [-W, WALL_H, D], [W, WALL_H, D], [0, RIDGE_H, D], 6);
        triangle(b, emit, rng, [-W, WALL_H, -D], [W, WALL_H, -D], [0, RIDGE_H, -D], 6);
      },
    },
    {
      // Roof slopes, shingle courses parallel to the ridge
      group: "core",
      weight: 15,
      style: { glyphs: [[G.dot, 1]], size: [0.85, 1.1] },
      sample: (n, emit, rng) => {
        const [l, r] = apportion(n, [1, 1]);
        const zSpan = 2 * (D + EAVE);
        const pick = (slope: number) => (rng() < 0.62 ? slope : rng() < 0.5 ? G.colon : G.dot);
        quad(l, emit, rng, [-(W + EAVE), WALL_H - 0.25, -(D + EAVE)], [0, 0, zSpan], [W + EAVE, RIDGE_H - WALL_H + 0.25, 0], {
          rows: 8,
          glyph: () => pick(G.slash),
        });
        quad(r, emit, rng, [W + EAVE, WALL_H - 0.25, -(D + EAVE)], [0, 0, zSpan], [-(W + EAVE), RIDGE_H - WALL_H + 0.25, 0], {
          rows: 8,
          glyph: () => pick(G.backslash),
        });
      },
    },
    {
      // Roof edges: ridge, eaves, rakes
      group: "core",
      weight: 3.2,
      style: { glyphs: [[G.plus, 0.5], [G.dash, 0.5]] },
      sample: (n, emit, rng) => {
        const z0 = -(D + EAVE);
        const z1 = D + EAVE;
        const ex = W + EAVE;
        const ey = WALL_H - 0.25;
        polyline(n, emit, rng, [
          [[0, RIDGE_H, z0], [0, RIDGE_H, z1]],
          [[-ex, ey, z0], [-ex, ey, z1]],
          [[ex, ey, z0], [ex, ey, z1]],
          [[-ex, ey, z1], [0, RIDGE_H, z1], G.slash],
          [[ex, ey, z1], [0, RIDGE_H, z1], G.backslash],
          [[-ex, ey, z0], [0, RIDGE_H, z0], G.slash],
          [[ex, ey, z0], [0, RIDGE_H, z0], G.backslash],
        ]);
      },
    },
    {
      // Door and window frames with muntins
      group: "core",
      weight: 4.2,
      style: { glyphs: [[G.plus, 1]] },
      sample: (n, emit, rng) => {
        const z = D + 0.03;
        const [door, w1, w2, w3, mun] = apportion(n, [3, 1.5, 1.5, 1.3, 1.6]);
        rectOutline(door, emit, rng, [-0.46, 0, z], [0.92, 0, 0], [0, 1.76, 0], G.dash, G.bar);
        rectOutline(w1, emit, rng, [-W * 0.82, 0.92, z], [0.76, 0, 0], [0, 0.7, 0], G.dash, G.bar);
        rectOutline(w2, emit, rng, [W * 0.82 - 0.76, 0.92, z], [0.76, 0, 0], [0, 0.7, 0], G.dash, G.bar);
        rectOutline(w3, emit, rng, [-W - 0.03, 0.92, -D * 0.3], [0, 0, 0.86], [0, 0.7, 0], G.dash, G.bar);
        const cx1 = -W * 0.82 + 0.38;
        const cx2 = W * 0.82 - 0.38;
        polyline(mun, emit, rng, [
          [[cx1, 0.92, z], [cx1, 1.62, z], G.colon],
          [[cx1 - 0.38, 1.27, z], [cx1 + 0.38, 1.27, z], G.plus],
          [[cx2, 0.92, z], [cx2, 1.62, z], G.colon],
          [[cx2 - 0.38, 1.27, z], [cx2 + 0.38, 1.27, z], G.plus],
          [[0.3, 0.9, z + 0.02], [0.34, 0.9, z + 0.02], G.o], // door handle
        ]);
      },
    },
    {
      // Chimney
      group: "core",
      weight: 2.6,
      style: { glyphs: [[G.colon, 0.5], [G.plus, 0.5]] },
      sample: (n, emit, rng) => {
        const [edges, face] = apportion(n, [0.6, 0.4]);
        boxEdges(edges, emit, rng, [0.95, 2.75, -0.8], [1.5, 4.25, -0.25]);
        quad(face, emit, rng, [0.95, 2.95, -0.25], [0.55, 0, 0], [0, 1.3, 0], { rows: 6, glyph: () => G.dash });
      },
    },
    {
      // Porch steps and a stacked wood pile — small human-scale cues
      group: "core",
      weight: 3.4,
      style: { glyphs: [[G.dash, 0.6], [G.colon, 0.4]] },
      sample: (n, emit, rng) => {
        const [steps, pile] = apportion(n, [1, 1.3]);
        const [s1, s2] = apportion(steps, [1, 1]);
        quad(s1, emit, rng, [-0.75, 0.3, D + 0.05], [1.5, 0, 0], [0, 0, 0.42], { rows: 3 });
        quad(s2, emit, rng, [-0.9, 0.12, D + 0.47], [1.8, 0, 0], [0, 0, 0.42], { rows: 3 });
        for (let i = 0; i < pile; i++) {
          const col = Math.floor(rng() * 6);
          const row = Math.floor(rng() * (5 - (col > 3 ? 1 : 0)));
          const ang = rng() * Math.PI * 2;
          emit(W + 0.45 + col * 0.17 + Math.cos(ang) * 0.05, 0.09 + row * 0.16 + Math.sin(ang) * 0.05, D - 0.2 + gaussian(rng, 0, 0.02), rng() < 0.6 ? G.o : G.dot);
        }
      },
    },
  ];
}

function forestParts(trees: Tree[]): Part[] {
  return [
    {
      group: "surround",
      weight: 66,
      style: { glyphs: [[G.star, 0.34], [G.plus, 0.3], [G.colon, 0.18], [G.dot, 0.18]], size: [0.85, 1.15], flex: 1 },
      sample: (n, emit, rng) => {
        const counts = apportion(
          n,
          trees.map((t) => Math.pow(t.h, 1.7)),
        );
        trees.forEach((t, i) => (t.kind === "conifer" ? sampleConifer : sampleRoundTree)(counts[i], emit, rng, t));
      },
    },
    {
      group: "surround",
      weight: 21,
      style: { glyphs: [[G.dot, 0.78], [G.colon, 0.16], [G.plus, 0.06]], size: [0.7, 1.0], flex: 0.15 },
      sample: (n, emit, rng) =>
        groundDisc(n, emit, rng, [0, 0, -1.2], 12, {
          falloff: 0.85,
          undulation: 0.12,
          exclude: (x, z) => Math.abs(x) < W + 0.1 && Math.abs(z) < D + 0.1,
        }),
    },
    {
      // Footpath from the door towards the viewer
      group: "surround",
      weight: 1.6,
      style: { glyphs: [[G.dot, 0.75], [G.colon, 0.25]], size: [0.65, 0.9] },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const t = rng();
          const z = D + 0.9 + t * 4.2;
          const x = Math.sin(t * 2.4) * 1.3 * t;
          const w = 0.45 + t * 0.35;
          emit(x + (rng() - 0.5) * 2 * w, 0.03, z + gaussian(rng, 0, 0.05));
        }
      },
    },
  ];
}

function atmosphereParts(): Part[] {
  return [
    {
      // Chimney smoke, drifting with the wind
      group: "atmosphere",
      weight: 20,
      style: { glyphs: [[G.dot, 0.6], [G.o, 0.15], [G.colon, 0.25]], size: [0.6, 1.0], flex: 2 },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const s = Math.pow(rng(), 1.3);
          const spread = 0.12 + s * 0.9;
          const a = rng() * Math.PI * 2;
          const rr = Math.sqrt(rng()) * spread;
          emit(
            1.22 + s * 1.5 + Math.sin(s * 5) * 0.25 + Math.cos(a) * rr,
            4.35 + s * 2.4 + Math.sin(a) * rr * 0.6,
            -0.52 - s * 0.7 + Math.sin(a + 1) * rr,
          );
        }
      },
    },
    {
      // Air: sparse suspended particles — the medium sound travels through
      group: "atmosphere",
      weight: 80,
      style: { glyphs: [[G.dot, 0.9], [G.colon, 0.1]], size: [0.5, 0.8], flex: 1.6 },
      sample: (n, emit, rng) => {
        for (let i = 0; i < n; i++) {
          const a = rng() * Math.PI * 2;
          const r = 3 + Math.sqrt(rng()) * 7;
          emit(Math.cos(a) * r, 0.4 + Math.pow(rng(), 1.6) * 5.5, Math.sin(a) * r - 1.5);
        }
      },
    },
  ];
}

export const cabinForest: EnvironmentDefinition = {
  id: "cabin-forest",
  build(count, seed) {
    const rng = mulberry32(seed);
    const trees = plantTrees(mulberry32(seed + 101));
    return composeEnvironment(rng, count, [...cabinParts(), ...forestParts(trees), ...atmosphereParts()]);
  },
};
