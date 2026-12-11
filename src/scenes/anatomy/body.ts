/**
 * The human body: a neutral standing figure, arms slightly away from the
 * torso, built from tapered capsules and ellipsoids (no mesh, no model).
 * Height ≈ 9 units, feet on y = 0, facing +z. No face, no clothing.
 *
 * Also exports the nervous system pathways, used both faintly inside the
 * body and in full in the nervous-system environment.
 */
import type { Vec3 } from "@/types";
import { capsule, ellipsoid, smoothCurve, type Pathway, type Solid } from "./geometry";
import type { Rng } from "@/utils/random";

export const BODY_ANCHORS = {
  brain: [0, 8.98, 0.02] as Vec3,
  ear: [0.48, 8.3, -0.02] as Vec3,
  heart: [0.2, 6.38, 0.2] as Vec3,
  nerves: [0, 5.35, -0.28] as Vec3,
};

/** Mirror helper: build a left/right pair. */
const lr = <T,>(f: (s: 1 | -1) => T): T[] => [f(-1), f(1)];

export function bodySolids(): Solid[] {
  const s: Solid[] = [
    // head and neck
    ellipsoid([0, 8.38, 0.02], [0.47, 0.6, 0.55]),
    ellipsoid([0, 8.0, 0.16], [0.34, 0.3, 0.38]), // jaw volume, no features
    capsule([0, 7.5, -0.02], [0, 7.92, 0.0], 0.23, 0.21),
    // torso
    ellipsoid([0, 6.55, 0.0], [0.98, 0.95, 0.55]),
    ellipsoid([0, 5.5, 0.02], [0.8, 0.85, 0.47]),
    ellipsoid([0, 4.62, 0.0], [0.86, 0.55, 0.5]),
    capsule([-0.92, 7.08, -0.02], [0.92, 7.08, -0.02], 0.3, 0.3), // shoulder line
    ...lr((k) => ellipsoid([0.42 * k, 6.75, 0.22], [0.5, 0.36, 0.3])), // pectoral volume
    ...lr((k) => ellipsoid([0.5 * k, 4.4, -0.1], [0.42, 0.36, 0.42])), // glutes / hips
  ];
  for (const k of [-1, 1] as const) {
    s.push(
      // arm: slightly away from the torso
      capsule([1.02 * k, 7.02, -0.02], [1.42 * k, 5.58, 0.02], 0.25, 0.19),
      capsule([1.42 * k, 5.58, 0.02], [1.72 * k, 4.3, 0.14], 0.18, 0.13),
      ellipsoid([1.82 * k, 3.92, 0.17], [0.11, 0.34, 0.2], [0, 0, 0.12 * k]),
      // leg
      capsule([0.44 * k, 4.42, 0.0], [0.55 * k, 2.42, 0.04], 0.36, 0.23),
      capsule([0.55 * k, 2.42, 0.04], [0.58 * k, 0.36, -0.04], 0.22, 0.13),
      ellipsoid([0.6 * k, 0.12, 0.16], [0.16, 0.12, 0.38]),
    );
  }
  return s;
}

/** Brain volume inside the head (faint, inside the body). */
export function headBrainSolids(): Solid[] {
  return [ellipsoid([0, 8.55, -0.02], [0.36, 0.34, 0.44])];
}

/** Small heart volume inside the chest. */
export function chestHeartSolids(): Solid[] {
  const [x, y, z] = BODY_ANCHORS.heart;
  return [ellipsoid([x + 0.04, y - 0.06, z], [0.17, 0.23, 0.16], [0, 0, 0.6]), ellipsoid([x - 0.08, y + 0.12, z - 0.04], [0.13, 0.12, 0.13])];
}

// ── nervous system ───────────────────────────────────────────────────────
/** Path ids (integer part of PointCloud.paths) */
export const PATH = {
  cord: 1,
  sympatheticL: 2,
  sympatheticR: 3,
  vagusL: 4,
  vagusR: 5,
  peripheral: 10, // + n for each branch
} as const;

const SPINE_TOP: Vec3 = [0, 7.78, -0.12];
const SPINE_BOTTOM: Vec3 = [0, 4.72, -0.3];

/** Spinal cord centre line, with the gentle S of the spine. */
export function spineCurve(): Vec3[] {
  return smoothCurve(
    [SPINE_TOP, [0, 7.2, -0.2], [0, 6.4, -0.36], [0, 5.6, -0.3], [0, 5.0, -0.2], SPINE_BOTTOM],
    6,
  );
}

const spineAt = (t: number): Vec3 => {
  // t: 0 top → 1 bottom (approximate, enough to root branches)
  const pts = spineCurve();
  return pts[Math.min(pts.length - 1, Math.round(t * (pts.length - 1)))];
};

/**
 * Peripheral nerves as branching pathways rooted on the spinal cord:
 * brachial nerves down the arms, sciatic down the legs, intercostal arcs
 * around the chest, and a few fine twigs. Fractions run outward from the cord,
 * so signals travel from the centre to the periphery.
 */
export function peripheralPathways(rng: Rng): Pathway[] {
  const out: Pathway[] = [];
  let id: number = PATH.peripheral;
  const push = (points: Vec3[], weight = 1, from = 0, span = 1) => out.push({ points, id: id++, weight, from, span });
  for (const k of [-1, 1] as const) {
    // brachial plexus → three nerves along the arm, splitting into the hand
    const plexus = spineAt(0.12);
    for (let j = 0; j < 3; j++) {
      const o = (j - 1) * 0.06;
      const arm = smoothCurve(
        [plexus, [0.55 * k, 7.12, -0.05], [1.05 * k, 6.95, 0.0 + o], [1.38 * k + o * k, 5.6, 0.04], [1.66 * k + o * k, 4.4, 0.14 + o], [1.8 * k + o * k, 3.95, 0.18]],
        6,
      );
      push(arm, 1.1, 0, 0.85);
      for (let f = 0; f < 2; f++) {
        const tip: Vec3 = [1.85 * k + (j - 1) * 0.06 * k, 3.6 - f * 0.08, 0.16 + (j - 1) * 0.08];
        push([arm[arm.length - 1], tip], 0.35, 0.85, 0.15);
      }
    }
    // lumbosacral plexus → sciatic → tibial / fibular to the foot
    const lumbar = spineAt(0.95);
    const sciatic = smoothCurve([lumbar, [0.35 * k, 4.4, -0.32], [0.5 * k, 3.6, -0.12], [0.55 * k, 2.55, -0.06]], 6);
    push(sciatic, 1.4, 0, 0.5);
    push(smoothCurve([sciatic[sciatic.length - 1], [0.57 * k, 1.5, -0.1], [0.58 * k, 0.45, -0.08], [0.62 * k, 0.12, 0.3]], 6), 1, 0.5, 0.5);
    push(smoothCurve([sciatic[sciatic.length - 1], [0.66 * k, 2.2, 0.08], [0.62 * k, 1.2, 0.14], [0.6 * k, 0.2, 0.4]], 6), 0.8, 0.5, 0.5);
    // femoral nerve at the front of the thigh
    push(smoothCurve([spineAt(0.85), [0.3 * k, 4.55, 0.25], [0.48 * k, 3.6, 0.22], [0.55 * k, 2.6, 0.2]], 6), 0.8, 0, 0.6);
    // intercostal arcs around the chest
    for (let r = 0; r < 7; r++) {
      const t = 0.22 + r * 0.075;
      const root = spineAt(t);
      const y = root[1] - 0.05;
      const pts: Vec3[] = [];
      for (let a = 0; a <= 8; a++) {
        const ang = (a / 8) * Math.PI * 0.92;
        const rx = 0.78 - r * 0.02;
        pts.push([Math.sin(ang) * rx * k, y - a * 0.025, root[2] + (1 - Math.cos(ang)) * 0.42]);
      }
      push(pts, 0.55);
    }
    // a few fine twigs off the arm and leg nerves
    for (let tw = 0; tw < 6; tw++) {
      const base: Vec3 = tw < 3 ? [1.2 * k + rng() * 0.3 * k, 6.2 - tw * 0.6, 0.02] : [0.52 * k, 3.8 - (tw - 3) * 0.9, -0.05];
      const tip: Vec3 = [base[0] + (0.12 + rng() * 0.18) * k, base[1] - 0.25 - rng() * 0.2, base[2] + (rng() - 0.5) * 0.3];
      push([base, tip], 0.25, 0.4, 0.4);
    }
  }
  return out;
}

/** Spinal cord, sympathetic chains and vagus nerves (paths). */
export function centralPathways(): { cord: Pathway; sympathetic: Pathway[]; vagus: Pathway[] } {
  const cord: Pathway = { points: spineCurve(), id: PATH.cord, radius: 0.05 };
  const chain = (k: -1 | 1): Pathway => ({
    id: k < 0 ? PATH.sympatheticL : PATH.sympatheticR,
    points: smoothCurve([[0.2 * k, 7.35, -0.14], [0.22 * k, 6.5, -0.26], [0.2 * k, 5.6, -0.2], [0.18 * k, 4.75, -0.12]], 6),
  });
  const vagus = (k: -1 | 1): Pathway => ({
    id: k < 0 ? PATH.vagusL : PATH.vagusR,
    points: smoothCurve(
      [[0.12 * k, 7.95, -0.02], [0.2 * k, 7.5, 0.04], [0.22 * k, 7.0, 0.06], [0.2 + 0.05 * k, 6.45, 0.12], [0.1 * k, 5.8, 0.1], [0.12 * k, 5.1, 0.12]],
      6,
    ),
  });
  return { cord, sympathetic: [chain(-1), chain(1)], vagus: [vagus(-1), vagus(1)] };
}

/** Sympathetic ganglia positions along both chains. */
export function gangliaPositions(): Vec3[] {
  const out: Vec3[] = [];
  for (const k of [-1, 1]) for (let i = 0; i < 12; i++) {
    const t = i / 11;
    out.push([0.2 * k + Math.sin(t * 3) * 0.02 * k, 7.3 - t * 2.55, -0.14 - Math.sin(t * Math.PI) * 0.12]);
  }
  return out;
}
