/**
 * Geometric samplers. Each one emits exactly `n` points describing a primitive.
 * They are deliberately "drawing" primitives (edges, courses, outlines) rather
 * than uniform volume fills: the eye reads structure from lines and rhythm,
 * which is what makes an ASCII particle object recognisable.
 */
import type { Vec3 } from "@/types";
import type { Emit } from "./compose";
import type { Rng } from "@/utils/random";
import { gaussian } from "@/utils/random";

type GlyphFn = (info: { u: number; v: number; edge: boolean }) => number | undefined;

/** Points along a segment, with optional perpendicular jitter. */
export function line(n: number, emit: Emit, rng: Rng, a: Vec3, b: Vec3, jitter = 0, glyph?: number) {
  for (let i = 0; i < n; i++) {
    const t = rng();
    emit(
      a[0] + (b[0] - a[0]) * t + gaussian(rng, 0, jitter),
      a[1] + (b[1] - a[1]) * t + gaussian(rng, 0, jitter),
      a[2] + (b[2] - a[2]) * t + gaussian(rng, 0, jitter),
      glyph,
    );
  }
}

/** Distributes n points over several segments proportionally to their length. */
export function polyline(n: number, emit: Emit, rng: Rng, segments: Array<[Vec3, Vec3, number?]>, jitter = 0) {
  const lengths = segments.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const total = lengths.reduce((s, l) => s + l, 0) || 1;
  for (let i = 0; i < n; i++) {
    let r = rng() * total;
    let k = 0;
    while (k < segments.length - 1 && r > lengths[k]) r -= lengths[k++];
    const [a, b, g] = segments[k];
    const t = rng();
    emit(
      a[0] + (b[0] - a[0]) * t + gaussian(rng, 0, jitter),
      a[1] + (b[1] - a[1]) * t + gaussian(rng, 0, jitter),
      a[2] + (b[2] - a[2]) * t + gaussian(rng, 0, jitter),
      g,
    );
  }
}

/** The 12 edges of an axis-aligned box. */
export function boxEdgeSegments(min: Vec3, max: Vec3): Array<[Vec3, Vec3, number?]> {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const c: Vec3[] = [
    [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1],
    [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1],
  ];
  const idx = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return idx.map(([a, b]) => [c[a], c[b]]);
}

export function boxEdges(n: number, emit: Emit, rng: Rng, min: Vec3, max: Vec3, jitter = 0.01) {
  polyline(n, emit, rng, boxEdgeSegments(min, max), jitter);
}

/** Rectangle outline in the plane spanned by origin + u·U + v·V. */
export function rectOutline(n: number, emit: Emit, rng: Rng, origin: Vec3, U: Vec3, V: Vec3, glyphH?: number, glyphV?: number) {
  const p = (u: number, v: number): Vec3 => [
    origin[0] + U[0] * u + V[0] * v,
    origin[1] + U[1] * u + V[1] * v,
    origin[2] + U[2] * u + V[2] * v,
  ];
  polyline(n, emit, rng, [
    [p(0, 0), p(1, 0), glyphH],
    [p(1, 0), p(1, 1), glyphV],
    [p(1, 1), p(0, 1), glyphH],
    [p(0, 1), p(0, 0), glyphV],
  ]);
}

/**
 * Samples a planar quad. `accept` can carve openings (doors, windows).
 * `rows` quantises v into courses (log walls, shelves, floorboards).
 */
export function quad(
  n: number,
  emit: Emit,
  rng: Rng,
  origin: Vec3,
  U: Vec3,
  V: Vec3,
  opts: { rows?: number; jitter?: number; accept?: (u: number, v: number) => boolean; glyph?: GlyphFn } = {},
) {
  const { rows, jitter = 0.01, accept, glyph } = opts;
  let guard = 0;
  for (let i = 0; i < n && guard < n * 40; guard++) {
    const u = rng();
    let v = rng();
    if (rows) v = (Math.floor(v * rows) + 0.5) / rows;
    if (accept && !accept(u, v)) continue;
    emit(
      origin[0] + U[0] * u + V[0] * v + gaussian(rng, 0, jitter),
      origin[1] + U[1] * u + V[1] * v + gaussian(rng, 0, jitter),
      origin[2] + U[2] * u + V[2] * v + gaussian(rng, 0, jitter),
      glyph?.({ u, v, edge: u < 0.03 || u > 0.97 }),
    );
    i++;
  }
}

/** Triangle (gable) between three points, uniform barycentric sampling. */
export function triangle(n: number, emit: Emit, rng: Rng, a: Vec3, b: Vec3, c: Vec3, rows?: number, glyph?: number) {
  for (let i = 0; i < n; i++) {
    let r1 = rng();
    let r2 = rng();
    if (r1 + r2 > 1) {
      r1 = 1 - r1;
      r2 = 1 - r2;
    }
    let x = a[0] + (b[0] - a[0]) * r1 + (c[0] - a[0]) * r2;
    let y = a[1] + (b[1] - a[1]) * r1 + (c[1] - a[1]) * r2;
    const z = a[2] + (b[2] - a[2]) * r1 + (c[2] - a[2]) * r2;
    if (rows) {
      const minY = Math.min(a[1], b[1], c[1]);
      const maxY = Math.max(a[1], b[1], c[1]);
      const k = (Math.floor(((y - minY) / (maxY - minY)) * rows) + 0.5) / rows;
      y = minY + k * (maxY - minY);
      x += gaussian(rng, 0, 0.01);
    }
    emit(x, y, z, glyph);
  }
}

/** Conical surface (conifer tier, lamp shade). Optional interior fill fraction. */
export function cone(
  n: number,
  emit: Emit,
  rng: Rng,
  base: Vec3,
  radius: number,
  height: number,
  opts: { fill?: number; jitter?: number; glyph?: (h: number, onRim: boolean) => number | undefined; droop?: number; rimBias?: number } = {},
) {
  const { fill = 0.15, jitter = 0.04, glyph, droop = 0, rimBias = 0 } = opts;
  for (let i = 0; i < n; i++) {
    // area-weighted height along the slant: more points near the base;
    // rimBias pins a share of points to the lower edge → crisp stepped silhouettes
    const h = rng() < rimBias ? rng() * 0.03 : 1 - Math.sqrt(rng());
    const a = rng() * Math.PI * 2;
    const inside = rng() < fill;
    const r = radius * (1 - h) * (inside ? Math.sqrt(rng()) : 1);
    const rim = !inside && h < 0.06;
    emit(
      base[0] + Math.cos(a) * r + gaussian(rng, 0, jitter),
      base[1] + h * height - (rim ? droop : 0) + gaussian(rng, 0, jitter * 0.6),
      base[2] + Math.sin(a) * r + gaussian(rng, 0, jitter),
      glyph?.(h, rim),
    );
  }
}

/** Ellipsoidal cloud (deciduous crown, lamp glow). Surface-biased. */
export function ellipsoid(n: number, emit: Emit, rng: Rng, center: Vec3, radii: Vec3, shell = 0.7, glyph?: number) {
  for (let i = 0; i < n; i++) {
    const u = rng() * 2 - 1;
    const a = rng() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = rng() < shell ? 0.9 + rng() * 0.12 : Math.cbrt(rng());
    emit(
      center[0] + Math.cos(a) * s * radii[0] * r,
      center[1] + u * radii[1] * r,
      center[2] + Math.sin(a) * s * radii[2] * r,
      glyph,
    );
  }
}

/** Vertical cylinder surface (trunks, posts, lamp stems). */
export function cylinder(n: number, emit: Emit, rng: Rng, base: Vec3, radius: number, height: number, glyph?: number) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    emit(base[0] + Math.cos(a) * radius, base[1] + rng() * height, base[2] + Math.sin(a) * radius, glyph);
  }
}

/** Ground disc with radial falloff and soft undulation. */
export function groundDisc(
  n: number,
  emit: Emit,
  rng: Rng,
  center: Vec3,
  radius: number,
  opts: { falloff?: number; undulation?: number; glyph?: (r: number) => number | undefined; exclude?: (x: number, z: number) => boolean } = {},
) {
  const { falloff = 0.6, undulation = 0.08, glyph, exclude } = opts;
  let guard = 0;
  for (let i = 0; i < n && guard < n * 30; guard++) {
    const r = radius * Math.pow(rng(), falloff);
    const a = rng() * Math.PI * 2;
    const x = center[0] + Math.cos(a) * r;
    const z = center[2] + Math.sin(a) * r;
    if (exclude?.(x, z)) continue;
    const y = center[1] + Math.sin(x * 0.7) * Math.cos(z * 0.5) * undulation + gaussian(rng, 0, 0.015);
    emit(x, y, z, glyph?.(r / radius));
    i++;
  }
}

/** Arched opening outline (semicircle on top of a rectangle) in the XY plane at z. */
export function archOutline(n: number, emit: Emit, rng: Rng, cx: number, y0: number, z: number, width: number, height: number, glyph?: number) {
  const r = width / 2;
  const straight = height - r;
  const lenSides = straight * 2;
  const lenArc = Math.PI * r;
  const total = lenSides + lenArc + width;
  for (let i = 0; i < n; i++) {
    let d = rng() * total;
    if (d < lenSides) {
      const side = d < straight ? -1 : 1;
      const y = y0 + (d % straight);
      emit(cx + side * r, y, z, glyph);
      continue;
    }
    d -= lenSides;
    if (d < lenArc) {
      const a = (d / lenArc) * Math.PI;
      emit(cx + Math.cos(a) * r, y0 + straight + Math.sin(a) * r, z, glyph);
      continue;
    }
    emit(cx - r + rng() * width, y0, z, glyph);
  }
}

/**
 * Lamp shade drawn as an outline: bottom rim, top rim and a few slant ribs.
 * Reads as an object rather than a solid (dense cones read as conifers).
 */
export function shadeOutline(
  n: number,
  emit: Emit,
  rng: Rng,
  base: Vec3,
  rBottom: number,
  rTop: number,
  height: number,
  opts: { ribs?: number; glyph?: number; rimGlyph?: number } = {},
) {
  const { ribs = 8, glyph, rimGlyph } = opts;
  const lenBottom = 2 * Math.PI * rBottom;
  const lenTop = 2 * Math.PI * rTop;
  const slant = Math.hypot(rBottom - rTop, height);
  const lenRibs = ribs * slant * 0.6; // ribs are lighter than the rims
  const total = lenBottom + lenTop + lenRibs;
  for (let i = 0; i < n; i++) {
    const d = rng() * total;
    if (d < lenBottom + lenTop) {
      const bottom = d < lenBottom;
      const r = bottom ? rBottom : rTop;
      const a = rng() * Math.PI * 2;
      emit(base[0] + Math.cos(a) * r, base[1] + (bottom ? 0 : height) + gaussian(rng, 0, 0.004), base[2] + Math.sin(a) * r, rimGlyph);
      continue;
    }
    const a = (Math.floor(rng() * ribs) / ribs) * Math.PI * 2;
    const t = rng();
    const r = rBottom + (rTop - rBottom) * t;
    emit(base[0] + Math.cos(a) * r, base[1] + t * height, base[2] + Math.sin(a) * r, glyph);
  }
}

/** Circle outline in the plane spanned by unit vectors U and V around `center`. */
export function circle(n: number, emit: Emit, rng: Rng, center: Vec3, U: Vec3, V: Vec3, radius: number, glyph?: number) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const c = Math.cos(a) * radius;
    const s = Math.sin(a) * radius;
    emit(center[0] + U[0] * c + V[0] * s, center[1] + U[1] * c + V[1] * s, center[2] + U[2] * c + V[2] * s, glyph);
  }
}
