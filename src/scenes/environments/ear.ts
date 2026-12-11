/**
 * Chapter 02 · S01 — The ear.
 * An exploded, sculptural section (left: outside, right: toward the brain):
 * pinna → ear canal → eardrum → ossicles (malleus, incus, stapes) → cochlea
 * (2¾ turns) and semicircular canals → auditory nerve.
 * One pathway (id EAR_PATH) runs through the whole chain, from the incoming
 * wavefronts to the nerve: the shader moves a signal along it.
 * Proportions are legible, not to scale. Anatomy after NIDCD "How Do We Hear?".
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import { composeEnvironment, apportion, type Emit, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid as ellipsoidCloud } from "@/scenes/particles/samplers";
import { gaussian, mulberry32, type Rng } from "@/utils/random";
import { add, basisFor, capsule, cross, ellipsoid, len, norm, pathways, scale, smoothCurve, sub, unionSurface, type Pathway } from "@/scenes/anatomy/geometry";
import { REGION } from "@/scenes/anatomy/regions";

export const EAR_PATH = 1;
/** Where each stage of the chain sits along the pathway (fraction 0..1). */
const F = { waves: [0, 0.12], canal: [0.12, 0.3], drum: [0.3, 0.34], ossicles: [0.34, 0.44], cochlea: [0.44, 0.86], nerve: [0.86, 1] } as const;
const tag = (range: readonly [number, number], u: number) => EAR_PATH + range[0] + (range[1] - range[0]) * Math.min(1, Math.max(0, u));

// ── layout (world units) ────────────────────────────────────────────────
const Y0 = 4.4; // vertical centre of the sculpture
const PINNA_C: Vec3 = [-4.3, Y0 + 0.2, 0.2];
const CONCHA: Vec3 = [-3.75, Y0 - 0.1, 0.5];
const DRUM: Vec3 = [-0.95, Y0, 0];
const DRUM_N = norm([1, 0.28, 0.22]);
const OVAL: Vec3 = [0.42, Y0 + 0.12, 0.08];
const COCHLEA_C: Vec3 = [1.65, Y0 - 0.45, 0.4];
const COCHLEA_AXIS = norm([0.3, -0.2, 0.93]);
const VESTIBULE: Vec3 = [0.85, Y0 + 0.3, -0.05];
const CANALS_C: Vec3 = [0.95, Y0 + 1.15, -0.35];
const NERVE_END: Vec3 = [5.4, Y0 + 0.5, -0.4];

export const EAR_ANCHORS = {
  pinna: PINNA_C,
  canal: [-2.4, Y0, 0.25] as Vec3,
  drum: DRUM,
  cochlea: COCHLEA_C,
  nerve: [3.6, Y0 + 0.3, -0.3] as Vec3,
};

// ── pinna: a parametric shell in its own plane, turned toward the viewer ──
const P_UP: Vec3 = [0, 1, 0];
const P_FACE = norm([-0.5, 0, 0.87]); // outward normal of the pinna
const P_SIDE = norm(cross(P_UP, P_FACE)); // "front" of the ear in its plane
const pinnaPoint = (s: number, y: number, d: number): Vec3 => add(PINNA_C, add(scale(P_SIDE, s), add(scale(P_UP, y), scale(P_FACE, d))));

/** Helix rim: an open ellipse from front-top, over the top, down the back. */
const rim = (t: number, k = 1): [number, number] => {
  const a = (0.35 + t * 1.38) * Math.PI; // 63° → 311°
  return [Math.cos(a) * 1.25 * k, 0.25 + Math.sin(a) * 1.9 * k];
};

function pinnaSurface(n: number, emit: Emit, rng: Rng) {
  const [scapha, concha, lobule] = apportion(n, [5, 3, 1.4]);
  for (let i = 0; i < scapha; i++) {
    const t = rng();
    const k = 0.62 + rng() * 0.38;
    const [s, y] = rim(t, k);
    const d = 0.32 * Math.pow((k - 0.62) / 0.38, 3) + 0.06 * Math.sin(((k - 0.62) / 0.38) * Math.PI);
    const ring = Math.abs(((k * 16) % 1) - 0.5) < 0.18;
    if (!ring && rng() < 0.55) continue;
    emit(...pinnaPoint(s, y, d), ring ? G.dot : G.colon);
  }
  for (let i = 0; i < concha; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng());
    const s = 0.3 + Math.cos(a) * r * 0.68;
    const y = -0.3 + Math.sin(a) * r * 0.8;
    emit(...pinnaPoint(s, y, -0.42 * (1 - r * r)), r > 0.85 ? G.colon : G.dot);
  }
  for (let i = 0; i < lobule; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng());
    emit(...pinnaPoint(0.0 + Math.cos(a) * r * 0.55, -1.85 + Math.sin(a) * r * 0.5, 0.05 * (1 - r)), G.dot);
  }
}

function pinnaLines(n: number, emit: Emit, rng: Rng) {
  const [helix, anti, tragus] = apportion(n, [5, 3, 1]);
  for (let i = 0; i < helix; i++) {
    const t = rng();
    const [s, y] = rim(t, 1);
    const roll = rng() * Math.PI;
    emit(...pinnaPoint(s * (1 + Math.cos(roll) * 0.05), y + Math.sin(roll) * 0.08, 0.32 + Math.sin(roll) * 0.12), t > 0.2 && t < 0.8 ? G.dash : G.bar);
  }
  for (let i = 0; i < anti; i++) {
    const t = 0.15 + rng() * 0.65;
    const [s, y] = rim(t, 0.6);
    emit(...pinnaPoint(s, y, 0.14 + gaussian(rng, 0, 0.02)), G.colon);
    if (t < 0.32 && rng() < 0.5) {
      // the two upper crura of the antihelix
      const [s2, y2] = rim(t, 0.78);
      emit(...pinnaPoint((s + s2) / 2, (y + y2) / 2 + 0.1, 0.16), G.colon);
    }
  }
  for (let i = 0; i < tragus; i++) {
    const a = rng() * Math.PI;
    emit(...pinnaPoint(1.05 + Math.sin(a) * 0.16, -0.35 + Math.cos(a) * 0.32, 0.1), G.colon);
  }
}

// ── canal, eardrum, ossicles ────────────────────────────────────────────
const canalCurve = smoothCurve([CONCHA, [-3.0, Y0 + 0.1, 0.35], [-2.2, Y0 - 0.06, 0.22], [-1.5, Y0 + 0.04, 0.08], DRUM], 8);

function canalTube(n: number, emit: Emit, rng: Rng) {
  for (let i = 0; i < n; i++) {
    const u = rng();
    const idx = u * (canalCurve.length - 1);
    const a = canalCurve[Math.floor(idx)];
    const b = canalCurve[Math.min(canalCurve.length - 1, Math.floor(idx) + 1)];
    const c = add(a, scale(sub(b, a), idx % 1));
    const [e1, e2] = basisFor(sub(b, a));
    const ang = rng() * Math.PI * 2;
    const r = 0.36 - u * 0.08;
    const ring = Math.abs(((u * 22) % 1) - 0.5) < 0.12;
    if (!ring && rng() < 0.5) {
      i--;
      continue;
    }
    emit(...add(c, add(scale(e1, Math.cos(ang) * r), scale(e2, Math.sin(ang) * r))), ring ? G.dot : G.colon, tag(F.canal, u), REGION.canal);
  }
}

function eardrum(n: number, emit: Emit, rng: Rng) {
  const [e1, e2] = basisFor(DRUM_N);
  const R = 0.55;
  const [rimN, spokes, skin] = apportion(n, [2, 2, 3]);
  const point = (r: number, a: number): Vec3 =>
    add(DRUM, add(add(scale(e1, Math.cos(a) * r), scale(e2, Math.sin(a) * r)), scale(DRUM_N, 0.14 * (1 - r / R))));
  for (let i = 0; i < rimN; i++) emit(...point(R, rng() * Math.PI * 2), G.o, tag(F.drum, 0));
  for (let i = 0; i < spokes; i++) {
    const a = (Math.floor(rng() * 10) / 10) * Math.PI * 2;
    const r = rng() * R;
    emit(...point(r, a), G.dot, tag(F.drum, 1 - r / R));
  }
  for (let i = 0; i < skin; i++) {
    const r = Math.sqrt(rng()) * R;
    emit(...point(r, rng() * Math.PI * 2), G.dot, tag(F.drum, 1 - r / R));
  }
}

const UMBO = add(DRUM, scale(DRUM_N, 0.14));
const ossicleChain = smoothCurve([UMBO, [-0.62, Y0 + 0.82, 0.04], [-0.2, Y0 + 0.95, -0.05], [0.02, Y0 + 0.36, 0.02], OVAL], 6);
function ossicleSolids() {
  return [
    // malleus: handle on the eardrum, head in the attic
    capsule(UMBO, [-0.6, Y0 + 0.78, 0.04], 0.05, 0.09),
    ellipsoid([-0.55, Y0 + 0.95, 0.03], [0.17, 0.2, 0.16]),
    // incus: body and long process
    ellipsoid([-0.22, Y0 + 0.97, -0.05], [0.21, 0.17, 0.15], [0, 0, 0.3]),
    capsule([-0.15, Y0 + 0.85, -0.03], [0.02, Y0 + 0.36, 0.02], 0.07, 0.05),
    // stapes: head, two crura, footplate on the oval window
    capsule([0.02, Y0 + 0.36, 0.02], [0.4, Y0 + 0.2, -0.08], 0.04, 0.035),
    capsule([0.02, Y0 + 0.36, 0.02], [0.4, Y0 + 0.2, 0.24], 0.04, 0.035),
    ellipsoid(OVAL, [0.04, 0.12, 0.22]),
  ];
}

// ── cochlea ─────────────────────────────────────────────────────────────
const TURNS = 2.75;
const [CU, CV] = (() => {
  const toBase = sub(VESTIBULE, COCHLEA_C);
  const u = norm(sub(toBase, scale(COCHLEA_AXIS, toBase[0] * COCHLEA_AXIS[0] + toBase[1] * COCHLEA_AXIS[1] + toBase[2] * COCHLEA_AXIS[2])));
  return [u, cross(COCHLEA_AXIS, u)];
})();
/** Centre line of the cochlear duct, t ∈ [0 base … 1 apex]. */
function cochleaAt(t: number): Vec3 {
  const a = t * TURNS * Math.PI * 2;
  const R = 1.05 * (1 - 0.8 * Math.pow(t, 0.85));
  return add(COCHLEA_C, add(add(scale(CU, Math.cos(a) * R), scale(CV, Math.sin(a) * R)), scale(COCHLEA_AXIS, 0.95 * Math.pow(t, 0.9))));
}
const ductRadius = (t: number) => 0.4 - 0.29 * t;

function cochleaTube(n: number, emit: Emit, rng: Rng) {
  for (let i = 0; i < n; i++) {
    // more points on the wide base: pick t with density ∝ radius × turn length
    let t = rng();
    for (let k = 0; k < 4 && rng() > (ductRadius(t) * (1 - 0.7 * t)) / 0.4; k++) t = rng();
    const c = cochleaAt(t);
    const [e1, e2] = basisFor(sub(cochleaAt(Math.min(1, t + 0.004)), cochleaAt(Math.max(0, t - 0.004))));
    const ang = rng() * Math.PI * 2;
    const r = ductRadius(t);
    const ring = Math.abs(((t * 60) % 1) - 0.5) < 0.16;
    emit(...add(c, add(scale(e1, Math.cos(ang) * r), scale(e2, Math.sin(ang) * r))), ring ? G.colon : G.dot, tag(F.cochlea, t), REGION.cochlea);
  }
}

/** Basilar membrane with its rows of hair cells, inside the duct. */
function hairCells(n: number, emit: Emit, rng: Rng) {
  for (let i = 0; i < n; i++) {
    const t = rng();
    const c = cochleaAt(t);
    const row = Math.floor(rng() * 4); // one inner + three outer rows
    const off = (row === 0 ? -0.06 : 0.02 + row * 0.035) * (1 - 0.5 * t);
    const radial = norm(sub(c, add(COCHLEA_C, scale(COCHLEA_AXIS, 0.95 * Math.pow(t, 0.9)))));
    const p = add(c, add(scale(radial, off), scale(COCHLEA_AXIS, -0.04)));
    emit(...p, row === 0 ? G.plus : G.bar, tag(F.cochlea, t), REGION.cochlea);
  }
}

// ── semicircular canals, vestibule ───────────────────────────────────────
function canalLoops(): Pathway[] {
  const normals: Vec3[] = [[0, 1, 0], norm([1, 0, 1]), norm([1, 0, -1])];
  return normals.map((nrm, i) => {
    const [a, b] = basisFor(nrm);
    const c = add(CANALS_C, scale(add(a, b), 0.12 * (i - 1)));
    const pts: Vec3[] = [];
    for (let k = 0; k <= 40; k++) {
      const ang = (k / 40) * Math.PI * 1.85;
      pts.push(add(c, add(scale(a, Math.cos(ang) * 0.52), scale(b, Math.sin(ang) * 0.52))));
    }
    return { points: pts, id: 0, radius: 0.06 };
  });
}

// ── auditory nerve ──────────────────────────────────────────────────────
function nerveFibres(rng: Rng): Pathway[] {
  const out: Pathway[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const o = add(scale(CU, Math.cos(a) * 0.14), scale(CV, Math.sin(a) * 0.14));
    const vestib = i >= 11; // three fibres from the vestibular organs
    const start = vestib ? add(CANALS_C, [0, -0.45, 0.1]) : add(add(COCHLEA_C, scale(COCHLEA_AXIS, 0.25)), o);
    const bundle = (k: number): Vec3 => add([0, (rng() - 0.5) * 0.12 * k, (rng() - 0.5) * 0.12 * k], scale(o, k * 0.8));
    out.push({
      id: EAR_PATH,
      from: F.nerve[0],
      span: F.nerve[1] - F.nerve[0],
      points: smoothCurve([start, add([2.5, Y0 - 0.1, -0.2], bundle(0.6)), add([3.7, Y0 + 0.25, -0.35], bundle(0.4)), add(NERVE_END, bundle(1.2))], 8),
    });
  }
  return out;
}

// ── surroundings: the temporal bone, the side of the head ────────────────
function headContext(n: number, emit: Emit, rng: Rng) {
  const c: Vec3 = [3.2, Y0 + 0.3, -0.8];
  const r: Vec3 = [4.4, 4.2, 4.0];
  let written = 0;
  while (written < n) {
    const lat = Math.floor(rng() * 18);
    const phi = ((lat + 0.5) / 18) * Math.PI;
    const a = rng() * Math.PI * 2;
    const p: Vec3 = [c[0] + Math.sin(phi) * Math.cos(a) * r[0], c[1] + Math.cos(phi) * r[1], c[2] + Math.sin(phi) * Math.sin(a) * r[2]];
    // a cut-away: only the back half of the head shell, left of the nerve
    if (p[2] > c[2] + 0.6 || p[0] < -1.2) continue;
    emit(...p, G.dot);
    written++;
  }
}

function wavefronts(n: number, emit: Emit, rng: Rng) {
  const src: Vec3 = [-11.5, Y0 + 0.6, 3.2];
  const toEar = norm(sub(CONCHA, src));
  const dist = len(sub(CONCHA, src));
  const radii = [0.45, 0.58, 0.7, 0.8, 0.88].map((k) => k * dist);
  const per = apportion(n, radii);
  radii.forEach((R, i) => {
    for (let k = 0; k < per[i]; k++) {
      // a cap of the sphere facing the ear
      const [a, b] = basisFor(toEar);
      const th = Math.sqrt(rng()) * 0.62;
      const ph = rng() * Math.PI * 2;
      const d = norm(add(scale(toEar, Math.cos(th)), add(scale(a, Math.sin(th) * Math.cos(ph)), scale(b, Math.sin(th) * Math.sin(ph) * 0.55))));
      emit(...add(src, scale(d, R)), G.colon, tag(F.waves, R / dist));
    }
  });
}

function earParts(seed: number): Part[] {
  const nRng = mulberry32(seed + 5);
  const fibres = nerveFibres(nRng);
  return [
    // ── SURROUND ──────────────────────────────────────────────────────────
    { group: "surround", weight: 36, style: { glyphs: [[G.dot, 1]], size: [0.7, 1.0], region: REGION.pinna }, sample: (n, e, r) => pinnaSurface(n, e, r) },
    { group: "surround", weight: 12, style: { glyphs: [[G.dot, 1]], size: [0.7, 1.0], region: REGION.canal }, sample: (n, e, r) => canalTube(n, e, r) },
    { group: "surround", weight: 30, style: { glyphs: [[G.dot, 1]], size: [0.7, 1.0], region: REGION.cochlea }, sample: (n, e, r) => cochleaTube(n, e, r) },
    {
      group: "surround",
      weight: 7,
      style: { glyphs: [[G.dot, 0.7], [G.colon, 0.3]], size: [0.65, 0.9], region: REGION.cochlea },
      sample: (n, e, r) => unionSurface(n, e, r, [ellipsoid(VESTIBULE, [0.42, 0.36, 0.34])]),
    },
    {
      // middle-ear cavity, a faint shell around the ossicles
      group: "surround",
      weight: 6,
      style: { glyphs: [[G.dot, 1]], size: [0.55, 0.8], region: REGION.middleEar },
      sample: (n, e, r) => unionSurface(n, e, r, [ellipsoid([-0.3, Y0 + 0.45, 0.05], [0.95, 0.95, 0.75])], { accept: (p) => (p[2] < 0.1 ? 1 : 0.15) }),
    },
    { group: "surround", weight: 9, style: { glyphs: [[G.dot, 1]], size: [0.5, 0.7] }, sample: (n, e, r) => headContext(n, e, r) },

    // ── CORE ──────────────────────────────────────────────────────────────
    { group: "core", weight: 17, style: { glyphs: [[G.dash, 1]], size: [0.8, 1.05], region: REGION.pinna }, sample: (n, e, r) => pinnaLines(n, e, r) },
    { group: "core", weight: 8, style: { glyphs: [[G.dot, 1]], size: [0.8, 1.05], region: REGION.middleEar }, sample: (n, e, r) => eardrum(n, e, r) },
    {
      group: "core",
      weight: 11,
      style: { glyphs: [[G.colon, 0.5], [G.plus, 0.3], [G.o, 0.2]], size: [0.8, 1.05], region: REGION.middleEar },
      sample: (n, e, r) => {
        const L = ossicleChain.length - 1;
        unionSurface(n, e, r, ossicleSolids(), {
          margin: 0.005,
          path: (p) => {
            let best = 0;
            let bd = Infinity;
            for (let i = 0; i <= L; i++) {
              const d = len(sub(p, ossicleChain[i]));
              if (d < bd) [bd, best] = [d, i];
            }
            return tag(F.ossicles, best / L);
          },
        });
      },
    },
    { group: "core", weight: 12, style: { glyphs: [[G.plus, 0.5], [G.bar, 0.5]], size: [0.7, 0.95], region: REGION.cochlea }, sample: (n, e, r) => hairCells(n, e, r) },
    {
      group: "core",
      weight: 11,
      style: { glyphs: [[G.colon, 0.5], [G.dot, 0.5]], size: [0.75, 1.0], region: REGION.cochlea },
      sample: (n, e, r) => pathways(n, e, r, canalLoops(), { jitter: 0.008 }),
    },
    {
      group: "core",
      weight: 22,
      style: { glyphs: [[G.dash, 0.45], [G.dot, 0.35], [G.colon, 0.2]], size: [0.75, 1.0], region: REGION.auditoryNerve },
      sample: (n, e, r) => pathways(n, e, r, fibres, { jitter: 0.01 }),
    },

    // ── ATMOSPHERE ────────────────────────────────────────────────────────
    { group: "atmosphere", weight: 70, style: { glyphs: [[G.colon, 0.6], [G.dot, 0.4]], size: [0.6, 0.9], flex: 0.5 }, sample: (n, e, r) => wavefronts(n, e, r) },
    {
      group: "atmosphere",
      weight: 30,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.4 },
      sample: (n, e, r) => ellipsoidCloud(n, e, r, [0, Y0, -1], [8, 4, 4], 0.1),
    },
  ];
}

export const ear: EnvironmentDefinition = {
  id: "ear",
  anchors: EAR_ANCHORS,
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, earParts(seed));
  },
};
