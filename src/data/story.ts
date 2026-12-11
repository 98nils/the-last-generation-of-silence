/**
 * The whole story on one scroll track: Chapter 01 (The World of Sound), then
 * the narrative chapters 02 (The Human Body), 03 (The Mind), 04 (The Solution).
 *
 * Each chapter authors its own choreography in vh from its own start; this
 * module places them end to end, normalises every position to one progress
 * value (0..1) and builds the single environment list the particle engine
 * morphs through — so a chapter change is a particle reorganisation like any
 * other, never a cut.
 */
import type { EnvironmentDefinition } from "@/types";
import type { Keyframe } from "@/scenes/transitions/timeline";
import { ARRIVAL_VH, CHAPTER01_ENVIRONMENTS, HERO_WINDOW, KEYFRAMES as CH1_KEYFRAMES, SCROLL_LENGTH_VH as CH1_VH, STATEMENTS as CH1_STATEMENTS, type Statement } from "./chapter01";
import { CH2, CH2_MARKERS, CHAPTER02, MARKER_STAGES } from "./chapter02";
import { CHAPTER03 } from "./chapter03";
import { CHAPTER04, FINALE } from "./chapter04";
import type { NarrativeChapter, NarrativeStatement, NarrativeStep } from "./narrative";

type W4 = [number, number, number, number];
const w4 = (w: W4, f: (x: number) => number) => w.map(f) as W4;

export const NARRATIVE: NarrativeChapter[] = [CHAPTER02, CHAPTER03, CHAPTER04];

// ── Placement ──────────────────────────────────────────────────────────────
/** vh at which each chapter starts on the track (index = chapter number). */
const START_VH: number[] = [0, 0];
/** first stage index of each chapter in STORY_ENVIRONMENTS */
const STAGE0: number[] = [0, 0];
{
  let vh = CH1_VH;
  let stage = CHAPTER01_ENVIRONMENTS.length;
  for (const ch of NARRATIVE) {
    START_VH[ch.n] = vh;
    STAGE0[ch.n] = stage;
    vh += ch.lengthVh;
    stage += ch.environments.length;
  }
}

export const STORY_ENVIRONMENTS: EnvironmentDefinition[] = [...CHAPTER01_ENVIRONMENTS, ...NARRATIVE.flatMap((c) => c.environments)];
export const STORY_LENGTH_VH = CH1_VH + NARRATIVE.reduce((s, c) => s + c.lengthVh, 0);

/** Progress of a position given in vh from the start of chapter `n`. */
export const chAt = (n: number, vh: number) => (START_VH[n] + vh) / STORY_LENGTH_VH;
export const ch2At = (vh: number) => chAt(2, vh);
const k1 = CH1_VH / STORY_LENGTH_VH;

/** Stage index of Chapter 02's first environment (kept for tests and tools). */
export const CH2_STAGE = STAGE0[2];

/** Progress from which the interface speaks each chapter (index = chapter number). */
export const CHAPTER_STARTS: number[] = [0, 0, ...NARRATIVE.map((c) => chAt(c.n, c.startVh))];
/** Where the chapter navigation lands: the chapter's opening, fully composed. */
export const CHAPTER_ENTRY: number[] = [0, 0, ...NARRATIVE.map((c) => chAt(c.n, c.title.vh[1] + 30))];

export function chapterAt(p: number): number {
  let n = 1;
  for (let i = 2; i < CHAPTER_STARTS.length; i++) if (p >= CHAPTER_STARTS[i]) n = i;
  return n;
}

// ── Keyframes ──────────────────────────────────────────────────────────────
export const STORY_KEYFRAMES: Keyframe[] = [
  ...CH1_KEYFRAMES.map((k) => ({ ...k, at: k.at * k1, tone: k.dB, wave: k.dB / 120, ink: 0 })),
  ...NARRATIVE.flatMap((ch) =>
    ch.beats.map((b) => ({
      at: chAt(ch.n, b.vh),
      stage: STAGE0[ch.n] + b.stage,
      dB: 110,
      wind: b.wind ?? 0.22,
      scatter: 1,
      camera: { position: b.position, target: b.target },
      tone: 30,
      wave: b.wave,
      pulse: b.pulse ?? 0,
      signal: b.signal ?? 0,
      focus: b.focus,
      focusAmt: b.focusAmt ?? 0,
      ink: 1,
      fragment: b.fragment ?? 0,
      order: b.order ?? 0,
    })),
  ),
];

// ── Text windows ───────────────────────────────────────────────────────────
export const STORY_HERO_WINDOW = w4(HERO_WINDOW, (x) => x * k1);
export const STORY_CH1_STATEMENTS: Statement[] = CH1_STATEMENTS.map((s) => ({ ...s, window: w4(s.window, (x) => x * k1) }));
/** Progress at which each Chapter 01 level has arrived (dB → progress), for the interactive scale. */
export const STORY_LEVEL_AT: Record<number, number> = Object.fromEntries(Object.entries(ARRIVAL_VH).map(([dB, vh]) => [dB, (vh + 30) / STORY_LENGTH_VH]));

export const STORY_TITLES = NARRATIVE.map((c) => ({ n: c.n, window: w4(c.title.vh, (x) => chAt(c.n, x)) }));

export interface PlacedStatement extends NarrativeStatement {
  n: number;
  window: W4;
}
/** All narrative statements in document order (the markup renders them in the same order). */
export const STORY_N_STATEMENTS: PlacedStatement[] = NARRATIVE.flatMap((c) => c.statements.map((s) => ({ ...s, n: c.n, window: w4(s.vh, (x) => chAt(c.n, x)) })));

export interface PlacedStep extends NarrativeStep {
  at: number;
}
/** Panel steps per chapter (index = chapter number). */
export const STORY_STEPS: PlacedStep[][] = [[], [], ...NARRATIVE.map((c) => c.steps.map((s) => ({ ...s, at: chAt(c.n, s.vh) })))];
export const SECTION_NAMES_BY_CHAPTER = [[], [], ...NARRATIVE.map((c) => c.sectionNames)];

export const FINALE_WINDOW = w4(FINALE.vh, (x) => chAt(4, x));

// ── Chapter 02 exploration ─────────────────────────────────────────────────
export const STORY_MARKER_STAGES = MARKER_STAGES.map((s) => CH2_STAGE + s);
export const STORY_MARKERS = CH2_MARKERS.map((m) => ({ ...m, sectionAt: ch2At(m.sectionVh) }));
/** Where "back to the body" returns: the intro figure, settled. */
export const BODY_RETURN_AT = ch2At(CH2.body + 40);
