/**
 * Particle correspondence.
 *
 * Environments are built group-contiguous with identical group budgets
 * (see compose.ts). Within each group, particles are re-ordered along a 3D
 * Morton (Z-order) curve computed in the group's normalised bounding box.
 * Index i in environment A is then paired with index i in environment B:
 *
 *   - semantic:  forest → shelves/books/floor, cabin → table/window/lamps
 *   - spatial:   left stays left, low stays low, near stays near (roughly)
 *   - chainable: the same ordering rule applies to any number of states,
 *                so A → B → C … all share one consistent particle identity.
 */
import type { PointCloud } from "@/types";

function spreadBits(v: number): number {
  // 10 bits → every third bit (30-bit Morton code)
  v &= 0x3ff;
  v = (v | (v << 16)) & 0x030000ff;
  v = (v | (v << 8)) & 0x0300f00f;
  v = (v | (v << 4)) & 0x030c30c3;
  v = (v | (v << 2)) & 0x09249249;
  return v;
}

export function morton3(x: number, y: number, z: number): number {
  // y is the most significant axis: vertical order is the most legible
  return ((spreadBits(y) << 2) | (spreadBits(x) << 1) | spreadBits(z)) >>> 0;
}

export function orderForMorph(cloud: PointCloud): PointCloud {
  const { count, positions, groups } = cloud;
  const order = new Uint32Array(count);
  const keys = new Float64Array(count);

  let start = 0;
  while (start < count) {
    const g = groups[start];
    let end = start;
    while (end < count && groups[end] === g) end++;

    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = start; i < end; i++) {
      for (let k = 0; k < 3; k++) {
        const v = positions[i * 3 + k];
        if (v < min[k]) min[k] = v;
        if (v > max[k]) max[k] = v;
      }
    }
    const q = (v: number, k: number) => Math.floor(((v - min[k]) / (max[k] - min[k] || 1)) * 1023);
    for (let i = start; i < end; i++) {
      keys[i] = morton3(q(positions[i * 3], 0), q(positions[i * 3 + 1], 1), q(positions[i * 3 + 2], 2));
    }
    const idx = Array.from({ length: end - start }, (_, j) => start + j);
    idx.sort((a, b) => keys[a] - keys[b]);
    idx.forEach((src, j) => (order[start + j] = src));
    start = end;
  }

  return permute(cloud, order);
}

export function permute(cloud: PointCloud, order: Uint32Array): PointCloud {
  const n = cloud.count;
  const out: PointCloud = {
    count: n,
    positions: new Float32Array(n * 3),
    glyphs: new Float32Array(n),
    sizes: new Float32Array(n),
    flex: new Float32Array(n),
    groups: new Uint8Array(n),
    regions: new Float32Array(n),
    paths: new Float32Array(n),
  };
  for (let i = 0; i < n; i++) {
    const s = order[i];
    out.positions[i * 3] = cloud.positions[s * 3];
    out.positions[i * 3 + 1] = cloud.positions[s * 3 + 1];
    out.positions[i * 3 + 2] = cloud.positions[s * 3 + 2];
    out.glyphs[i] = cloud.glyphs[s];
    out.sizes[i] = cloud.sizes[s];
    out.flex[i] = cloud.flex[s];
    out.groups[i] = cloud.groups[s];
    out.regions[i] = cloud.regions[s];
    out.paths[i] = cloud.paths[s];
  }
  return out;
}

/**
 * Per-particle start delay (0..1) for a transition from `from`.
 * The surround (forest) leaves first, from the outside in; the core (cabin)
 * follows; atmosphere drifts throughout. A little randomness breaks the front.
 */
export function computeDelays(from: PointCloud, seeds: Float32Array): Float32Array {
  const n = from.count;
  const delays = new Float32Array(n);
  let maxR = 0;
  for (let i = 0; i < n; i++) {
    const r = Math.hypot(from.positions[i * 3], from.positions[i * 3 + 2]);
    if (r > maxR) maxR = r;
  }
  for (let i = 0; i < n; i++) {
    const r = Math.hypot(from.positions[i * 3], from.positions[i * 3 + 2]) / (maxR || 1);
    const h = Math.min(1, Math.max(0, from.positions[i * 3 + 1] / 8));
    const s = seeds[i];
    let d: number;
    switch (from.groups[i]) {
      case 0: // core: starts mid-way, top first (roof lifts off before walls)
        d = 0.38 + (1 - h) * 0.28 + s * 0.14;
        break;
      case 1: // surround: outside in
        d = (1 - r) * 0.42 + s * 0.16;
        break;
      default: // atmosphere
        d = s * 0.85;
    }
    delays[i] = Math.min(1, Math.max(0, d));
  }
  return delays;
}
