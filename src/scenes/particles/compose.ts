import type { MorphGroup, PointCloud } from "@/types";
import { MORPH_GROUP_ORDER } from "@/types";
import type { Rng } from "@/utils/random";
import { randRange, weightedPick } from "@/utils/random";

/** Share of the particle budget per morph group — identical for every environment. */
export const GROUP_FRACTIONS: Record<MorphGroup, number> = {
  core: 0.3,
  surround: 0.62,
  atmosphere: 0.08,
};

export type GlyphWeights = ReadonlyArray<readonly [number, number]>;

export interface PartStyle {
  glyphs: GlyphWeights;
  /** anatomical region id for every particle of the part (0 = none) */
  region?: number;
  /** [min, max] relative glyph size */
  size?: readonly [number, number];
  /** response to wind (0 rigid … 1 leaves … 2 smoke) */
  flex?: number;
}

/**
 * Called by samplers for each point. `glyph` overrides the part's distribution;
 * `path` tags the point's position along a pathway (id + fraction, see PointCloud);
 * `region` overrides the part's anatomical region for this point.
 */
export type Emit = (x: number, y: number, z: number, glyph?: number, path?: number, region?: number) => void;

export interface Part {
  group: MorphGroup;
  /** relative share of the group budget */
  weight: number;
  style: PartStyle;
  /** Must call `emit` exactly `n` times (extra calls are ignored, missing ones are padded). */
  sample: (n: number, emit: Emit, rng: Rng) => void;
}

/** Largest-remainder apportionment: integer counts that sum exactly to `total`. */
export function apportion(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const raw = weights.map((w) => (w / sum) * total);
  const out = raw.map(Math.floor);
  let rest = total - out.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => [r - Math.floor(r), i] as const)
    .sort((a, b) => b[0] - a[0]);
  for (let k = 0; rest > 0; k = (k + 1) % order.length, rest--) out[order[k][1]]++;
  return out;
}

export function groupBudgets(count: number): Record<MorphGroup, number> {
  const counts = apportion(
    count,
    MORPH_GROUP_ORDER.map((g) => GROUP_FRACTIONS[g]),
  );
  return { core: counts[0], surround: counts[1], atmosphere: counts[2] };
}

/**
 * Builds a PointCloud of exactly `count` particles from a list of parts.
 * Group budgets are fixed (GROUP_FRACTIONS); within a group, parts share the
 * budget by weight. This guarantees every environment is morph-compatible.
 */
export function composeEnvironment(rng: Rng, count: number, parts: Part[]): PointCloud {
  const positions = new Float32Array(count * 3);
  const glyphs = new Float32Array(count);
  const sizes = new Float32Array(count);
  const flex = new Float32Array(count);
  const groups = new Uint8Array(count);
  const regions = new Float32Array(count);
  const paths = new Float32Array(count);
  const budgets = groupBudgets(count);

  let cursor = 0;
  MORPH_GROUP_ORDER.forEach((group, gi) => {
    const groupParts = parts.filter((p) => p.group === group);
    if (groupParts.length === 0) throw new Error(`Environment is missing parts for group "${group}"`);
    const partCounts = apportion(
      budgets[group],
      groupParts.map((p) => p.weight),
    );

    groupParts.forEach((part, pi) => {
      const n = partCounts[pi];
      const start = cursor;
      let written = 0;
      const [sMin, sMax] = part.style.size ?? [0.85, 1.1];
      const region = part.style.region ?? 0;
      const emit: Emit = (x, y, z, glyph, path, reg) => {
        if (written >= n) return;
        const i = start + written;
        regions[i] = reg ?? region;
        paths[i] = path ?? 0;
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        glyphs[i] = glyph ?? weightedPick(rng, part.style.glyphs);
        sizes[i] = randRange(rng, sMin, sMax);
        flex[i] = part.style.flex ?? 0;
        groups[i] = gi;
        written++;
      };
      part.sample(n, emit, rng);
      // Pad defensively: duplicate already written points with a tiny offset.
      while (written < n) {
        const src = start + Math.floor(rng() * Math.max(written, 1));
        emit(
          positions[src * 3] + (rng() - 0.5) * 0.02,
          positions[src * 3 + 1] + (rng() - 0.5) * 0.02,
          positions[src * 3 + 2] + (rng() - 0.5) * 0.02,
          undefined,
          paths[src],
          regions[src],
        );
      }
      cursor += n;
    });
  });

  return { count, positions, glyphs, sizes, flex, groups, regions, paths };
}
