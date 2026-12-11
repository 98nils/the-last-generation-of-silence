import { describe, expect, it } from "vitest";
import { groupBudgets } from "@/scenes/particles/compose";
import { CHAPTER02_ENVIRONMENTS } from "@/data/chapter02";
import { GLYPHS } from "@/scenes/particles/glyphs";

const N = 12000;

describe.each(CHAPTER02_ENVIRONMENTS.map((e) => [e.id, e] as const))("chapter 02 environment %s", (_, env) => {
  const t0 = performance.now();
  const cloud = env.build(N, 1977);
  const ms = performance.now() - t0;

  it("builds the requested count with the shared group budgets", () => {
    expect(cloud.count).toBe(N);
    const budgets = groupBudgets(N);
    const counts = [0, 0, 0];
    cloud.groups.forEach((g) => counts[g]++);
    expect(counts).toEqual([budgets.core, budgets.surround, budgets.atmosphere]);
  });

  it("has finite positions, valid glyphs, region and path tags", () => {
    expect(cloud.positions.every(Number.isFinite)).toBe(true);
    cloud.glyphs.forEach((g) => expect(g >= 0 && g < GLYPHS.length && Number.isInteger(g)).toBe(true));
    expect(cloud.regions.length).toBe(N);
    expect(cloud.paths.every((v) => Number.isFinite(v) && v >= 0)).toBe(true);
  });

  it("is deterministic and builds quickly", () => {
    const again = env.build(N, 1977);
    expect(Array.from(again.positions.slice(0, 300))).toEqual(Array.from(cloud.positions.slice(0, 300)));
    expect(ms).toBeLessThan(1500);
  });
});
