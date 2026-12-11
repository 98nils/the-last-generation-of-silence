/**
 * 110 dB · Beyond comfort.
 * NIDCD: sirens 110–129 dBA. Purdue: 110 dB — average human pain threshold
 * (live rock music 108–114 dB, riveting machine 110 dB); 120 dB "painful".
 * An emergency vehicle at close range, its light bar on, at a crossing. The
 * concentric rings around the siren are an illustrative wavefront — a visual
 * device, not a measured sound field.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid, polyline, quad } from "@/scenes/particles/samplers";
import { mulberry32, randRange } from "@/utils/random";
import { boxSegs, dashes, facadeSegs, lampPostSegs, placer, ringSegs, trafficLightSegs, transform, wheelSegs, type Segment } from "./kit";

const VAN_ORIGIN: Vec3 = [0.6, 0, -0.6];
const VAN_ANGLE = -0.38;
const KERB_Z = -3.6;
const BUILD_Z = -6.4;

/** Box ambulance, cab at +x. */
function vanSegs(): Segment[] {
  const hw = 1.08;
  const segs: Segment[] = [
    ...boxSegs([-3.0, 0.5, -hw], [1.3, 2.85, hw]), // patient module
    ...boxSegs([1.3, 0.5, -hw + 0.05], [2.9, 1.35, hw - 0.05]), // bonnet / cab base
  ];
  for (const z of [-hw + 0.05, hw - 0.05]) {
    segs.push([[1.3, 2.3, z], [2.2, 2.3, z], G.dash], [[2.2, 2.3, z], [2.9, 1.35, z], G.slash], [[1.9, 1.35, z], [1.9, 2.3, z], G.bar]);
  }
  segs.push([[2.2, 2.3, -hw + 0.05], [2.2, 2.3, hw - 0.05], G.dash], [[2.9, 1.35, -hw + 0.05], [2.9, 1.35, hw - 0.05], G.dash]);
  // side band, rear doors, a plus sign on the side
  for (const z of [-hw - 0.01, hw + 0.01]) {
    segs.push([[-3.0, 1.35, z], [2.9, 1.35, z], G.dash], [[-3.0, 1.55, z], [1.3, 1.55, z], G.dash]);
    segs.push([[-1.2, 2.0, z], [-0.4, 2.0, z], G.dash], [[-0.8, 1.65, z], [-0.8, 2.35, z], G.bar]);
  }
  segs.push([[-3.01, 0.5, 0], [-3.01, 2.85, 0], G.bar]);
  // light bars: cab roof and module corners
  segs.push(...boxSegs([1.45, 2.3, -0.75], [2.15, 2.5, 0.75]));
  for (const z of [-0.5, 0, 0.5]) segs.push(...ringSegs([1.8, 2.4, z], [1, 0, 0], [0, 0, 1], 0.1, 8, G.o));
  for (const [x, z] of [[-2.9, -hw], [-2.9, hw], [1.2, -hw], [1.2, hw]] as const) segs.push(...ringSegs([x, 2.75, z], [1, 0, 0], [0, 1, 0], 0.08, 8, G.o));
  for (const x of [-2.0, 1.9]) for (const z of [-hw, hw]) segs.push(...wheelSegs(x, 0.42, z, 0.42, 5));
  return segs;
}

function sirenParts(seed: number): Part[] {
  const place = placer(VAN_ORIGIN, VAN_ANGLE);
  const van = transform(vanSegs(), place);
  const siren = place([1.8, 2.45, 0]);
  const br = mulberry32(seed + 31);
  const facades: Segment[] = [];
  const windows: Vec3[] = [];
  for (let x = -13; x < 13; ) {
    const w = randRange(br, 3.5, 5.5);
    const f = facadeSegs(x, x + w, BUILD_Z, 3, randRange(br, 6.5, 10.5), { floorH: 3.1, bay: 1.5, shop: true });
    facades.push(...f.segs);
    windows.push(...f.windows);
    x += w + 0.1;
  }
  return [
    // ── SURROUND ────────────────────────────────────────────────────────────
    {
      group: "surround",
      weight: 34,
      style: { glyphs: [[G.dash, 1]] },
      sample: (n, emit, rng) => {
        const [lines, lit] = apportion(n, [3, 1]);
        polyline(lines, emit, rng, facades, 0.005);
        const on = windows.filter((_, i) => (i * 5) % 4 === 0);
        for (let i = 0; i < lit; i++) {
          const w = on[Math.floor(rng() * on.length)];
          emit(w[0] + (rng() - 0.5) * 0.7, w[1] + (rng() - 0.5) * 1.3, w[2] + 0.01, G.colon);
        }
      },
    },
    {
      // Road, crossing stripes, kerbs, street furniture
      group: "surround",
      weight: 32,
      style: { glyphs: [[G.dot, 0.6], [G.dash, 0.4]], size: [0.65, 0.95] },
      sample: (n, emit, rng) => {
        const [road, marks, zebra, furniture] = apportion(n, [1.2, 0.6, 0.8, 0.6]);
        quad(road, emit, rng, [-13, 0, KERB_Z], [26, 0, 0], [0, 0, 8.5], { rows: 14, jitter: 0.01, glyph: () => G.dot, accept: (u) => rng() < 1 - Math.pow(Math.abs(u - 0.5) * 2, 4) });
        polyline(marks, emit, rng, [[[-13, 0.02, KERB_Z], [13, 0.02, KERB_Z], G.dash], [[-13, 0.02, BUILD_Z + 0.1], [13, 0.02, BUILD_Z + 0.1], G.dash], ...dashes([-13, 0.02, 1.2], [13, 0.02, 1.2], 1.4, 1.1)]);
        const stripes: Segment[] = [];
        for (let x = -6.4; x < -3.2; x += 0.6) stripes.push([[x, 0.02, KERB_Z + 0.2], [x, 0.02, 4.6], G.bar], [[x + 0.22, 0.02, KERB_Z + 0.2], [x + 0.22, 0.02, 4.6], G.bar]);
        polyline(zebra, emit, rng, stripes, 0.006);
        polyline(furniture, emit, rng, [
          ...transform(trafficLightSegs(3.2), placer([-6.9, 0, KERB_Z - 0.4])),
          ...transform(lampPostSegs(6, 1.5), placer([5.8, 0, KERB_Z - 0.5], Math.PI / 2)),
        ], 0.004);
      },
    },

    // ── CORE ────────────────────────────────────────────────────────────────
    {
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dash, 0.5], [G.bar, 0.3], [G.colon, 0.2]] },
      sample: (n, emit, rng) => polyline(n, emit, rng, van, 0.005),
    },

    // ── ATMOSPHERE ──────────────────────────────────────────────────────────
    {
      // Illustrative wavefronts around the siren (a device, not a measurement)
      group: "atmosphere",
      weight: 75,
      style: { glyphs: [[G.colon, 0.5], [G.dot, 0.5]], size: [0.6, 0.95], flex: 0.6 },
      sample: (n, emit, rng) => {
        const radii = [1.3, 2.5, 3.8, 5.2, 6.8];
        const per = apportion(n, radii.map((r) => r));
        radii.forEach((r, i) => {
          for (let k = 0; k < per[i]; k++) {
            const a = rng() * Math.PI * 2;
            const lift = (rng() - 0.5) * 0.12 * (1 + i * 0.4);
            emit(siren[0] + Math.cos(a) * r, siren[1] + lift - i * 0.18, siren[2] + Math.sin(a) * r);
          }
        });
      },
    },
    {
      group: "atmosphere",
      weight: 25,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.5 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [0, 2, -1], [8, 2, 4], 0.1),
    },
  ];
}

export const siren: EnvironmentDefinition = {
  id: "siren",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, sirenParts(seed));
  },
};
