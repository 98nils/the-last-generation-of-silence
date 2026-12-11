/**
 * Geometry toolkit for the anatomical sculptures.
 *
 * Organs are unions of simple solids (tapered capsules, rotated ellipsoids).
 * `unionSurface` samples points on the OUTER surface of the union only: a
 * point drawn on one solid is rejected when it lies inside another one. That
 * gives clean, continuous silhouettes (a shoulder flows into an arm) without
 * meshes or external models.
 *
 * Pathways (nerves, fibres, vessels) are polylines; points sampled along them
 * carry a path tag (id + fraction from the origin) for travelling signals.
 */
import type { Vec3 } from "@/types";
import type { Emit } from "@/scenes/particles/compose";
import type { Rng } from "@/utils/random";
import { gaussian } from "@/utils/random";

// ── small vector helpers ─────────────────────────────────────────────────
export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: Vec3): Vec3 => scale(a, 1 / (len(a) || 1));
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Two unit vectors perpendicular to `d` (and to each other). */
export function basisFor(d: Vec3): [Vec3, Vec3] {
  const n = norm(d);
  const helper: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = norm(cross(n, helper));
  return [u, cross(n, u)];
}

/** Rotation matrix (row-major 3×3) from Euler angles applied X, then Y, then Z. */
function rotation([rx, ry, rz]: Vec3): number[] {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
  // R = Rz · Ry · Rx
  return [
    cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
    sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
    -sy, cy * sx, cy * cx,
  ];
}
const mul = (m: number[], v: Vec3): Vec3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const mulT = (m: number[], v: Vec3): Vec3 => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];

// ── solids ───────────────────────────────────────────────────────────────
export interface Solid {
  /** signed distance (approximate), negative inside */
  sdf: (p: Vec3) => number;
  /** a random point on the solid's own surface */
  sample: (rng: Rng) => Vec3;
  /** relative surface area (for apportioning points) */
  area: number;
  /** a tag the caller can use (e.g. sub-region) */
  tag?: number;
}

/** Capsule from a to b whose radius goes from ra to rb. */
export function capsule(a: Vec3, b: Vec3, ra: number, rb: number, tag?: number): Solid {
  const ba = sub(b, a);
  const l2 = dot(ba, ba) || 1e-6;
  const L = Math.sqrt(l2);
  const [u, v] = basisFor(ba);
  const rMax = Math.max(ra, rb);
  const side = Math.PI * (ra + rb) * L;
  const caps = 2 * Math.PI * (ra * ra + rb * rb);
  return {
    tag,
    area: side + caps,
    sdf: (p) => {
      const pa = sub(p, a);
      const h = Math.min(1, Math.max(0, dot(pa, ba) / l2));
      return len(sub(pa, scale(ba, h))) - (ra + (rb - ra) * h);
    },
    sample: (rng) => {
      if (rng() < caps / (side + caps)) {
        const atA = rng() < (ra * ra) / (ra * ra + rb * rb);
        const r = atA ? ra : rb;
        const d = randomDir(rng);
        return add(atA ? a : b, scale(d, r));
      }
      let t = rng();
      for (let k = 0; k < 6 && rng() > (ra + (rb - ra) * t) / rMax; k++) t = rng();
      const r = ra + (rb - ra) * t;
      const ang = rng() * Math.PI * 2;
      return add(add(a, scale(ba, t)), add(scale(u, Math.cos(ang) * r), scale(v, Math.sin(ang) * r)));
    },
  };
}

/** Ellipsoid with semi-axes r, rotated by Euler angles `rot`. */
export function ellipsoid(c: Vec3, r: Vec3, rot: Vec3 = [0, 0, 0], tag?: number): Solid {
  const m = rotation(rot);
  const p16 = 1.6075;
  const area = 4 * Math.PI * Math.pow((Math.pow(r[0] * r[1], p16) + Math.pow(r[0] * r[2], p16) + Math.pow(r[1] * r[2], p16)) / 3, 1 / p16);
  return {
    tag,
    area,
    sdf: (p) => {
      const q = mulT(m, sub(p, c));
      const k0 = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]);
      const k1 = Math.hypot(q[0] / (r[0] * r[0]), q[1] / (r[1] * r[1]), q[2] / (r[2] * r[2]));
      return k1 < 1e-9 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
    },
    sample: (rng) => {
      // area-corrected: reject directions on the flat sides less often
      for (;;) {
        const d = randomDir(rng);
        const q: Vec3 = [d[0] * r[0], d[1] * r[1], d[2] * r[2]];
        const g = Math.hypot(q[0] / (r[0] * r[0]), q[1] / (r[1] * r[1]), q[2] / (r[2] * r[2]));
        const gMax = 1 / Math.min(r[0], r[1], r[2]);
        if (rng() * gMax <= g * 1.0001 || rng() < 0.15) return add(c, mul(m, q));
      }
    },
  };
}

export function randomDir(rng: Rng): Vec3 {
  const z = rng() * 2 - 1;
  const a = rng() * Math.PI * 2;
  const s = Math.sqrt(1 - z * z);
  return [Math.cos(a) * s, z, Math.sin(a) * s];
}

/** Outward normal of a union at p, by central differences. */
export function unionNormal(solids: Solid[], p: Vec3, h = 0.01): Vec3 {
  const f = (q: Vec3) => Math.min(...solids.map((s) => s.sdf(q)));
  return norm([
    f([p[0] + h, p[1], p[2]]) - f([p[0] - h, p[1], p[2]]),
    f([p[0], p[1] + h, p[2]]) - f([p[0], p[1] - h, p[2]]),
    f([p[0], p[1], p[2] + h]) - f([p[0], p[1], p[2] - h]),
  ]);
}

/**
 * Samples n points on the outer surface of a union of solids.
 * `accept` can thin the surface into patterns (bands, gyri) — it receives the
 * point and the index of the solid it came from and returns a probability.
 */
export function unionSurface(
  n: number,
  emit: Emit,
  rng: Rng,
  solids: Solid[],
  opts: {
    jitter?: number;
    accept?: (p: Vec3, solid: number) => number;
    glyph?: (p: Vec3, solid: number) => number | undefined;
    path?: (p: Vec3, solid: number) => number | undefined;
    region?: (p: Vec3, solid: number) => number | undefined;
    margin?: number;
  } = {},
) {
  const { jitter = 0.006, accept, glyph, path, region, margin = 0.015 } = opts;
  const total = solids.reduce((s, x) => s + x.area, 0);
  let written = 0;
  let guard = 0;
  while (written < n && guard < n * 60) {
    guard++;
    let r = rng() * total;
    let k = 0;
    while (k < solids.length - 1 && r > solids[k].area) r -= solids[k++].area;
    const p = solids[k].sample(rng);
    let inside = false;
    for (let j = 0; j < solids.length && !inside; j++) if (j !== k && solids[j].sdf(p) < -margin) inside = true;
    if (inside) continue;
    if (accept && rng() > accept(p, k)) continue;
    emit(p[0] + gaussian(rng, 0, jitter), p[1] + gaussian(rng, 0, jitter), p[2] + gaussian(rng, 0, jitter), glyph?.(p, k), path?.(p, k), region?.(p, k));
    written++;
  }
}

/** A point on an ellipsoid's surface along local unit direction `dir`. */
export function ellipsoidPoint(c: Vec3, r: Vec3, rot: Vec3, dir: Vec3): Vec3 {
  return add(c, mul(rotation(rot), [dir[0] * r[0], dir[1] * r[1], dir[2] * r[2]]));
}

/** Direction from polar angle φ (from +y) and azimuth α (from +z toward +x). */
export const polarDir = (phi: number, alpha: number): Vec3 => [Math.sin(phi) * Math.sin(alpha), Math.cos(phi), Math.sin(phi) * Math.cos(alpha)];

/** A chain of capsules through smooth control points. */
export function tube(ctrl: Vec3[], r0: number, r1: number, steps = 4, tag?: number): Solid[] {
  const pts = smoothCurve(ctrl, steps);
  const out: Solid[] = [];
  for (let i = 1; i < pts.length; i++) {
    const t0 = (i - 1) / (pts.length - 1);
    const t1 = i / (pts.length - 1);
    out.push(capsule(pts[i - 1], pts[i], r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1, tag));
  }
  return out;
}

// ── pathways ─────────────────────────────────────────────────────────────
export interface Pathway {
  points: Vec3[];
  /** integer id; points along it get path = id + fraction */
  id: number;
  /** fraction offset at the first point and its span (to chain pathways) */
  from?: number;
  span?: number;
  /** sampling weight multiplier (thickness of the stroke) */
  weight?: number;
  /** radius of the tube drawn around the line (0 = a line) */
  radius?: number;
  /** optional region tag (read by the caller's `region` option) */
  region?: number;
}

function polyLength(points: Vec3[]) {
  let L = 0;
  for (let i = 1; i < points.length; i++) L += len(sub(points[i], points[i - 1]));
  return L;
}

/** Point and fraction at distance-weighted parameter u ∈ [0,1] along a polyline. */
export function along(points: Vec3[], u: number): Vec3 {
  const L = polyLength(points) || 1;
  let d = u * L;
  for (let i = 1; i < points.length; i++) {
    const seg = len(sub(points[i], points[i - 1]));
    if (d <= seg || i === points.length - 1) return mix(points[i - 1], points[i], seg ? Math.min(1, d / seg) : 0);
    d -= seg;
  }
  return points[points.length - 1];
}

/** Samples n points across pathways, proportionally to length × weight. */
export function pathways(
  n: number,
  emit: Emit,
  rng: Rng,
  list: Pathway[],
  opts: { jitter?: number; glyph?: (u: number, p: Pathway) => number | undefined; region?: (p: Pathway) => number | undefined } = {},
) {
  const { jitter = 0.012, glyph, region } = opts;
  const lens = list.map((p) => polyLength(p.points) * (p.weight ?? 1));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  for (let i = 0; i < n; i++) {
    let r = rng() * total;
    let k = 0;
    while (k < list.length - 1 && r > lens[k]) r -= lens[k++];
    const pw = list[k];
    const u = rng();
    let p = along(pw.points, u);
    if (pw.radius) {
      const ahead = along(pw.points, Math.min(1, u + 0.01));
      const behind = along(pw.points, Math.max(0, u - 0.01));
      const [a, b] = basisFor(sub(ahead, behind));
      const ang = rng() * Math.PI * 2;
      p = add(p, add(scale(a, Math.cos(ang) * pw.radius), scale(b, Math.sin(ang) * pw.radius)));
    }
    const frac = (pw.from ?? 0) + u * (pw.span ?? 1);
    emit(
      p[0] + gaussian(rng, 0, jitter),
      p[1] + gaussian(rng, 0, jitter),
      p[2] + gaussian(rng, 0, jitter),
      glyph?.(u, pw),
      pw.id + Math.min(0.999, Math.max(0.001, frac)),
      region?.(pw),
    );
  }
}

/** Smooth polyline through control points (Catmull–Rom), `steps` per segment. */
export function smoothCurve(ctrl: Vec3[], steps = 8): Vec3[] {
  if (ctrl.length < 3) return ctrl;
  const out: Vec3[] = [];
  const P = (i: number) => ctrl[Math.max(0, Math.min(ctrl.length - 1, i))];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (k: number) =>
        0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push([f(0), f(1), f(2)]);
    }
  }
  out.push(ctrl[ctrl.length - 1]);
  return out;
}

// ── deterministic 3D value noise (for brain folds) ───────────────────────
function hash3(x: number, y: number, z: number) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function valueNoise(p: Vec3): number {
  const xi = Math.floor(p[0]);
  const yi = Math.floor(p[1]);
  const zi = Math.floor(p[2]);
  const f = (t: number) => t * t * (3 - 2 * t);
  const [u, v, w] = [f(p[0] - xi), f(p[1] - yi), f(p[2] - zi)];
  const c = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  return (
    lerp(
      lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
      lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
      w,
    ) * 2 - 1
  );
}
/** Fractal noise in [-1, 1]. */
export function fbm(p: Vec3, octaves = 3): number {
  let a = 0.5;
  let f = 1;
  let s = 0;
  let norm_ = 0;
  for (let i = 0; i < octaves; i++) {
    s += a * valueNoise([p[0] * f, p[1] * f, p[2] * f]);
    norm_ += a;
    a *= 0.5;
    f *= 2.03;
  }
  return s / norm_;
}
