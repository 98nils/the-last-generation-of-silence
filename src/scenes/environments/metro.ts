/**
 * 85 dB · Public transport — an underground platform as a train pulls in.
 * Neitzel et al. (Am J Public Health 2009), New York City transit: mean Leq
 * 80.4 dBA for the subway (79.3 inside cars, 81.1 on platforms), individual
 * in-car measurements up to 87.9 dBA. 85 dBA is also the NIDCD risk threshold
 * for long or repeated exposure — the narrative value sits at that edge.
 * A vaulted station, tiled walls, a platform with columns and waiting figures,
 * the train filling the track.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { cylinder, ellipsoid, polyline, quad } from "@/scenes/particles/samplers";
import { mulberry32 } from "@/utils/random";
import { boxSegs, busSegs, dashes, placer, transform, type Segment } from "./kit";

const X0 = -9;
const X1 = 9;
const VAULT_Z = 1.0; // vault axis
const VAULT_R = 4.3;
const SPRING = 3.0; // where the vault springs from the walls
const BACK_Z = VAULT_Z - VAULT_R;
const FRONT_Z = VAULT_Z + VAULT_R;
const PLATFORM_Y = 1.0;
const PLATFORM_Z0 = 1.35;

/** One rib of the vault in the (z, y) plane at x. */
function rib(x: number, sides = 14): Segment[] {
  const segs: Segment[] = [];
  const pt = (k: number): Vec3 => {
    const a = (k / sides) * Math.PI;
    return [x, SPRING + Math.sin(a) * VAULT_R, VAULT_Z - Math.cos(a) * VAULT_R];
  };
  for (let k = 0; k < sides; k++) segs.push([pt(k), pt(k + 1), G.colon]);
  segs.push([[x, 0, BACK_Z], [x, SPRING, BACK_Z], G.bar]);
  return segs;
}

function figure(x: number, z: number, h = 1.72): Segment[] {
  const y = PLATFORM_Y;
  return [
    [[x - 0.09, y, z], [x - 0.05, y + h * 0.48, z], G.bar],
    [[x + 0.09, y, z], [x + 0.05, y + h * 0.48, z], G.bar],
    [[x, y + h * 0.48, z], [x, y + h * 0.82, z], G.bar],
    [[x - 0.22, y + h * 0.8, z], [x + 0.22, y + h * 0.8, z], G.dash],
    [[x - 0.22, y + h * 0.8, z], [x - 0.26, y + h * 0.5, z], G.bar],
    [[x + 0.22, y + h * 0.8, z], [x + 0.26, y + h * 0.5, z], G.bar],
  ];
}

function metroParts(): Part[] {
  const train: Segment[] = [];
  for (const cx of [-6.0, 1.8, 9.6]) train.push(...transform(busSegs(7.6, 2.5), placer([cx, 0.05, -0.05], 0)));
  // couplings and pantograph-free roof line
  train.push([[X0, 3.18, -0.05], [X1, 3.18, -0.05], G.dash]);

  const structure: Segment[] = [];
  for (let x = X0; x <= X1 + 0.01; x += 2.25) structure.push(...rib(x));
  // longitudinal lines along the vault
  for (const k of [2, 4, 7, 10, 12]) {
    const a = (k / 14) * Math.PI;
    const y = SPRING + Math.sin(a) * VAULT_R;
    const z = VAULT_Z - Math.cos(a) * VAULT_R;
    structure.push([[X0, y, z], [X1, y, z], G.dash]);
  }
  // platform edge, safety line and columns
  structure.push(
    [[X0, PLATFORM_Y, PLATFORM_Z0], [X1, PLATFORM_Y, PLATFORM_Z0], G.dash],
    [[X0, PLATFORM_Y - 0.9, PLATFORM_Z0], [X1, PLATFORM_Y - 0.9, PLATFORM_Z0], G.dash],
    ...dashes([X0, PLATFORM_Y + 0.01, PLATFORM_Z0 + 0.45], [X1, PLATFORM_Y + 0.01, PLATFORM_Z0 + 0.45], 0.3, 0.18, G.dot),
  );
  // hanging signs and strip lights
  for (const x of [-5.2, 0.4, 6.0]) structure.push(...boxSegs([x - 0.9, 4.8, 2.7], [x + 0.9, 5.25, 2.76]), [[x, 5.25, 2.73], [x, 6.4, 2.73], G.bar]);
  for (let x = X0 + 0.6; x < X1; x += 3) structure.push([[x, 6.9, 2.4], [x + 1.6, 6.9, 2.4], G.dash]);
  // rails and sleepers
  const track: Segment[] = [
    [[X0, 0.1, -0.85], [X1, 0.1, -0.85], G.dash],
    [[X0, 0.1, 0.75], [X1, 0.1, 0.75], G.dash],
  ];
  for (let x = X0; x < X1; x += 0.6) track.push([[x, 0.02, -1.1], [x, 0.02, 1.0], G.dash]);

  const people: Segment[] = [];
  const spots: Array<[number, number, number?]> = [[-6.8, 2.6], [-6.2, 3.4, 1.6], [-2.6, 2.2], [-1.9, 2.9, 1.66], [2.8, 3.1], [3.5, 2.4, 1.6], [6.6, 3.6]];
  for (const [x, z, h] of spots) people.push(...figure(x, z, h));

  return [
    // ── SURROUND ────────────────────────────────────────────────────────────
    {
      group: "surround",
      weight: 34,
      style: { glyphs: [[G.colon, 0.5], [G.dash, 0.3], [G.bar, 0.2]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, structure, 0.005),
    },
    {
      // tiled back wall and platform surface
      group: "surround",
      weight: 30,
      style: { glyphs: [[G.dot, 0.7], [G.colon, 0.3]], size: [0.6, 0.85] },
      sample: (n, emit, rng) => {
        const [wall, floor, columns] = apportion(n, [1.4, 1, 0.45]);
        quad(wall, emit, rng, [X0, 0.2, BACK_Z + 0.02], [X1 - X0, 0, 0], [0, SPRING - 0.2, 0], { rows: 14, jitter: 0.004 });
        quad(floor, emit, rng, [X0, PLATFORM_Y, PLATFORM_Z0], [X1 - X0, 0, 0], [0, 0, FRONT_Z - PLATFORM_Z0], { rows: 10, jitter: 0.006 });
        const per = apportion(columns, [1, 1, 1, 1]);
        [-7.4, -2.8, 1.8, 6.4].forEach((x, i) => cylinder(per[i], emit, rng, [x, PLATFORM_Y, 3.6], 0.2, SPRING + 2.2, G.bar));
      },
    },
    {
      group: "surround",
      weight: 10,
      style: { glyphs: [[G.bar, 0.6], [G.dash, 0.25], [G.o, 0.15]] },
      sample: (n, emit, rng) => {
        polyline(n, (x, y, z, g) => emit(x, y, z, y > PLATFORM_Y + 1.5 && rng() < 0.35 ? G.o : g), rng, people, 0.006);
      },
    },
    {
      group: "surround",
      weight: 8,
      style: { glyphs: [[G.dash, 0.7], [G.dot, 0.3]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, track, 0.004),
    },

    // ── CORE: the train ─────────────────────────────────────────────────────
    {
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dash, 0.45], [G.bar, 0.35], [G.colon, 0.2]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, train, 0.005),
    },

    // ── ATMOSPHERE: dust and the air pushed ahead of the train ─────────────
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 0.8], [G.colon, 0.2]], size: [0.5, 0.85], flex: 1.6 },
      sample: (n, emit, rng) => {
        const [dust, push] = apportion(n, [1, 0.8]);
        ellipsoid(dust, emit, rng, [0, 3.4, 1.0], [8.5, 2.4, 3.2], 0.1);
        for (let i = 0; i < push; i++) {
          const t = rng();
          emit(-9.6 + t * 3.0, 0.6 + rng() * 2.8, -0.1 + (rng() - 0.5) * 2.4, t < 0.5 ? G.dash : G.dot);
        }
      },
    },
  ];
}

export const metro: EnvironmentDefinition = {
  id: "metro",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, metroParts());
  },
};
