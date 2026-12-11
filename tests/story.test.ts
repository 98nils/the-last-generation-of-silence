import { describe, expect, it } from "vitest";
import { groupBudgets } from "@/scenes/particles/compose";
import { GLYPHS } from "@/scenes/particles/glyphs";
import { sampleTimeline } from "@/scenes/transitions/timeline";
import { CHAPTER03 } from "@/data/chapter03";
import { CHAPTER04, FINALE } from "@/data/chapter04";
import { NEUTRAL, paletteAt } from "@/data/palette";
import { SOURCES } from "@/data/soundLevels";
import {
  CHAPTER_ENTRY,
  CHAPTER_STARTS,
  NARRATIVE,
  STORY_ENVIRONMENTS,
  STORY_KEYFRAMES,
  STORY_LEVEL_AT,
  STORY_N_STATEMENTS,
  STORY_STEPS,
  STORY_TITLES,
  chapterAt,
} from "@/data/story";
import type { Localized } from "@/i18n";

const N = 12000;

describe.each([...CHAPTER03.environments, ...CHAPTER04.environments].map((e) => [e.id, e] as const))("chapter 03/04 environment %s", (_, env) => {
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

  it("has finite positions, valid glyphs and path tags", () => {
    expect(cloud.positions.every(Number.isFinite)).toBe(true);
    cloud.glyphs.forEach((g) => expect(g >= 0 && g < GLYPHS.length && Number.isInteger(g)).toBe(true));
    expect(cloud.paths.every((v) => Number.isFinite(v) && v >= 0)).toBe(true);
  });

  it("is deterministic and builds quickly", () => {
    const again = env.build(N, 1977);
    expect(Array.from(again.positions.slice(0, 300))).toEqual(Array.from(cloud.positions.slice(0, 300)));
    expect(ms).toBeLessThan(1500);
  });
});

describe("story track", () => {
  it("has strictly ordered keyframes covering every environment", () => {
    for (let i = 1; i < STORY_KEYFRAMES.length; i++) expect(STORY_KEYFRAMES[i].at).toBeGreaterThan(STORY_KEYFRAMES[i - 1].at);
    const stages = new Set(STORY_KEYFRAMES.map((k) => k.stage));
    STORY_ENVIRONMENTS.forEach((_, i) => expect(stages.has(i)).toBe(true));
    expect(sampleTimeline(STORY_KEYFRAMES, 1).stage).toBe(STORY_ENVIRONMENTS.length - 1);
  });

  it("ends ordered and calm: the waveform stabilises", () => {
    const end = sampleTimeline(STORY_KEYFRAMES, 1);
    expect(end.order).toBeCloseTo(1, 5);
    expect(end.fragment).toBe(0);
    expect(end.ink).toBe(1);
  });

  it("detects the four chapters in order", () => {
    expect(chapterAt(0)).toBe(1);
    for (const n of [2, 3, 4]) {
      expect(chapterAt(CHAPTER_STARTS[n])).toBe(n);
      expect(chapterAt(CHAPTER_ENTRY[n])).toBe(n);
      expect(CHAPTER_ENTRY[n]).toBeLessThan(1);
    }
  });

  it("links every implemented dB level to a place on the track", () => {
    Object.values(STORY_LEVEL_AT).forEach((p) => expect(p > 0 && p < CHAPTER_STARTS[2]).toBe(true));
  });

  it("keeps the finale on screen until the end", () => {
    expect(STORY_TITLES).toHaveLength(3);
    expect(FINALE.vh[1]).toBeLessThan(CHAPTER04.lengthVh);
  });
});

const filled = (l: Localized) => l.en.trim().length > 0 && l.fr.trim().length > 0;

describe("narrative content", () => {
  it("is bilingual everywhere", () => {
    for (const ch of NARRATIVE) {
      ch.title.lines.forEach((l) => expect(filled(l)).toBe(true));
      expect(filled(ch.title.lede)).toBe(true);
      ch.statements.forEach((s) => [s.kicker, s.heading, s.body].forEach((l) => expect(filled(l)).toBe(true)));
      ch.steps.forEach((s) => [s.label, s.heading, s.body].forEach((l) => expect(filled(l)).toBe(true)));
      ch.sectionNames.forEach((l) => expect(filled(l)).toBe(true));
    }
    [...FINALE.lines, FINALE.message].forEach((l) => expect(filled(l)).toBe(true));
  });

  it("sources every factual step and statement with a registered source", () => {
    for (const ch of NARRATIVE) {
      ch.steps.forEach((s) => {
        if (s.evidence) expect(s.sources?.length).toBeGreaterThan(0);
        (s.sources ?? []).forEach((id) => expect(SOURCES[id]).toBeDefined());
        if (s.sources?.length) expect(s.evidence).toBeDefined();
      });
      ch.statements.forEach((s) => (s.source ?? []).forEach((id) => expect(SOURCES[id]).toBeDefined()));
    }
  });

  it("places steps in order within each chapter and every section name exists", () => {
    for (const n of [2, 3, 4]) {
      const steps = STORY_STEPS[n];
      for (let i = 1; i < steps.length; i++) expect(steps[i].at).toBeGreaterThan(steps[i - 1].at);
      const names = NARRATIVE.find((c) => c.n === n)!.sectionNames;
      steps.forEach((s) => expect(names[s.section]).toBeDefined());
    }
    expect(STORY_N_STATEMENTS.length).toBe(NARRATIVE.reduce((a, c) => a + c.statements.length, 0));
  });
});

describe("palette", () => {
  it("blends to the neutral ink identity for chapters 02–04", () => {
    const p = paletteAt(95, undefined, 1);
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    rgb(NEUTRAL.light).forEach((v, k) => expect(p.light[k]).toBeCloseTo(v, 3));
    rgb(NEUTRAL.dark).forEach((v, k) => expect(p.dark[k]).toBeCloseTo(v, 3));
  });
});
