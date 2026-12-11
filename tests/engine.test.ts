import { describe, expect, it } from "vitest";
import { apportion, groupBudgets } from "@/scenes/particles/compose";
import { cabinForest } from "@/scenes/environments/cabinForest";
import { library } from "@/scenes/environments/library";
import { orderForMorph, computeDelays } from "@/scenes/transitions/correspondence";
import { sampleTimeline } from "@/scenes/transitions/timeline";
import { CHAPTER01_ENVIRONMENTS, KEYFRAMES } from "@/data/chapter01";
import { SOUND_LEVELS } from "@/data/soundLevels";
import { GLYPHS } from "@/scenes/particles/glyphs";
import { rasterizeToAscii } from "@/components/ascii-engine/asciiRaster";

const N = 12000;

describe("apportion", () => {
  it("returns integers summing exactly to the total", () => {
    for (const total of [0, 1, 7, 999, 12345]) {
      const out = apportion(total, [3, 1.5, 0.2, 7]);
      expect(out.reduce((a, b) => a + b, 0)).toBe(total);
      out.forEach((v) => expect(Number.isInteger(v)).toBe(true));
    }
  });
});

describe.each(CHAPTER01_ENVIRONMENTS.map((e) => [e.id, e] as const))("environment %s", (_, env) => {
  const cloud = env.build(N, 1977);

  it("builds exactly the requested particle count", () => {
    expect(cloud.count).toBe(N);
    expect(cloud.positions.length).toBe(N * 3);
  });

  it("respects the shared group budgets", () => {
    const budgets = groupBudgets(N);
    const counts = [0, 0, 0];
    cloud.groups.forEach((g) => counts[g]++);
    expect(counts).toEqual([budgets.core, budgets.surround, budgets.atmosphere]);
  });

  it("contains only finite positions and valid glyphs", () => {
    expect(cloud.positions.every(Number.isFinite)).toBe(true);
    cloud.glyphs.forEach((g) => expect(g >= 0 && g < GLYPHS.length && Number.isInteger(g)).toBe(true));
  });

  it("is deterministic for a given seed", () => {
    const again = env.build(N, 1977);
    expect(Array.from(again.positions.slice(0, 300))).toEqual(Array.from(cloud.positions.slice(0, 300)));
  });
});

describe("morph correspondence", () => {
  const a = orderForMorph(cabinForest.build(N, 1977));
  const b = orderForMorph(library.build(N, 2990));

  it("keeps group identity aligned index-by-index", () => {
    for (let i = 0; i < N; i++) expect(a.groups[i]).toBe(b.groups[i]);
  });

  it("produces delays within [0, 1]", () => {
    const seeds = Float32Array.from({ length: N }, (_, i) => (i * 0.618) % 1);
    const d = computeDelays(a, seeds);
    d.forEach((v) => expect(v >= 0 && v <= 1).toBe(true));
  });
});

describe("chapter timeline", () => {
  it("is ordered and starts/ends on settled environments", () => {
    for (let i = 1; i < KEYFRAMES.length; i++) expect(KEYFRAMES[i].at).toBeGreaterThan(KEYFRAMES[i - 1].at);
    expect(sampleTimeline(KEYFRAMES, 0).stage).toBe(0);
    expect(sampleTimeline(KEYFRAMES, 1).stage).toBe(CHAPTER01_ENVIRONMENTS.length - 1);
  });

  it("never decreases in dB as the visitor scrolls", () => {
    let prev = -Infinity;
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const db = sampleTimeline(KEYFRAMES, p).dB;
      expect(db).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = db;
    }
  });

  it("only references implemented sound levels inside the chapter range", () => {
    const implemented = SOUND_LEVELS.filter((l) => l.implemented).map((l) => l.dB);
    KEYFRAMES.forEach((k) => expect(implemented).toContain(k.dB));
  });
});

describe("ASCII fallback rasteriser", () => {
  it("renders a non-empty grid of the requested size", () => {
    const art = rasterizeToAscii(cabinForest.build(6000, 1977), KEYFRAMES[2].camera, 80, 30);
    const lines = art.split("\n");
    expect(lines).toHaveLength(30);
    lines.forEach((l) => expect(l).toHaveLength(80));
    expect(art.replace(/\s/g, "").length).toBeGreaterThan(300);
  });
});

describe("intensity palette", () => {
  it("shows each regime's pure pair at settled levels and blends between", async () => {
    const { paletteAt, regimeAt, REGIMES } = await import("@/data/palette");
    const { hexToRgb } = await import("@/utils/math");
    const close = (a: number[], b: number[]) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
    for (const [dB, id] of [[10, "quiet"], [30, "quiet"], [40, "moderate"], [60, "moderate"], [70, "loud"], [80, "loud"], [90, "very-loud"], [100, "very-loud"], [110, "extreme"]] as const) {
      const r = REGIMES.find((x) => x.id === id)!;
      expect(regimeAt(dB).id).toBe(id);
      expect(close(paletteAt(dB).light, hexToRgb(r.light))).toBe(true);
      expect(close(paletteAt(dB).dark, hexToRgb(r.dark))).toBe(true);
    }
    const mid = paletteAt(35).dark;
    expect(close(mid, hexToRgb(REGIMES[0].dark)) || close(mid, hexToRgb(REGIMES[1].dark))).toBe(false);
  });

  it("assigns every implemented level to an environment in the chapter", async () => {
    const { CHAPTER01_ENVIRONMENTS } = await import("@/data/chapter01");
    const ids = new Set(CHAPTER01_ENVIRONMENTS.map((e) => e.id));
    for (const l of SOUND_LEVELS) {
      expect(l.implemented).toBe(true);
      expect(ids.has(l.environment!)).toBe(true);
    }
  });
});

describe("translations", () => {
  it("has a French and English text for every level and statement, with French spacing", async () => {
    const { t } = await import("@/i18n");
    const { STATEMENTS } = await import("@/data/chapter01");
    const all = [
      ...SOUND_LEVELS.flatMap((l) => [l.label, l.title, l.body]),
      ...STATEMENTS.flatMap((s) => [s.kicker, s.heading, s.body]),
    ];
    for (const v of all) {
      expect(v.en.length).toBeGreaterThan(0);
      expect(v.fr.length).toBeGreaterThan(0);
    }
    expect(t({ en: "a: b", fr: "a : b ; c" }, "fr")).toBe("a : b ; c");
    expect(t({ en: "at 85 dBA", fr: "à 85 dBA" }, "en")).toBe("at 85 dBA");
  });
});
