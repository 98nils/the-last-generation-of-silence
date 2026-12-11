/**
 * Shared shape of the narrative chapters (02 The Human Body, 03 The Mind,
 * 04 The Solution). Chapter 01 keeps its own dB-driven model (chapter01.ts).
 *
 * Positions are authored in vh from the start of each chapter; story.ts places
 * the chapters end to end and normalises everything to one progress value.
 */
import type { EnvironmentDefinition, Vec3 } from "@/types";
import type { Localized } from "@/i18n";
import type { SourceId } from "./soundLevels";

/** How solid a claim is — shown on screen next to every panel step. */
export type Evidence = "established" | "association" | "emerging";

/** A resting point of a chapter's choreography (stage is local to the chapter). */
export interface Beat {
  vh: number;
  stage: number;
  position: Vec3;
  target: Vec3;
  /** waveform intensity 0..1 (visual metaphor) */
  wave: number;
  wind?: number;
  pulse?: number;
  signal?: number;
  focus?: [number, number];
  focusAmt?: number;
  fragment?: number;
  order?: number;
}

/** Left-column editorial statement. */
export interface NarrativeStatement {
  id: string;
  /** [fadeInStart, fullIn, fadeOutStart, gone] in vh from the chapter start */
  vh: [number, number, number, number];
  kicker: Localized;
  heading: Localized;
  body: Localized;
  source?: SourceId[];
}

/** Bottom-right panel step: one fact, its sources and its evidence status. */
export interface NarrativeStep {
  /** vh from the chapter start at which the step becomes active */
  vh: number;
  /** index into the chapter's section names */
  section: number;
  label: Localized;
  heading: Localized;
  body: Localized;
  evidence?: Evidence;
  sources?: SourceId[];
}

/** Opening card, set in the title face. */
export interface TitleCard {
  vh: [number, number, number, number];
  kicker: Localized;
  lines: Localized[];
  lede: Localized;
}

export interface NarrativeChapter {
  /** 2, 3 or 4 */
  n: number;
  environments: EnvironmentDefinition[];
  beats: Beat[];
  lengthVh: number;
  /** vh from which the interface speaks this chapter (the previous scene has gone) */
  startVh: number;
  title: TitleCard;
  statements: NarrativeStatement[];
  steps: NarrativeStep[];
  sectionNames: Localized[];
  /** footnote under the chapter's last statement (one entry per line) */
  endNote: Localized[];
}

/** Statement window: fades in around `from`, holds, fades out around `to`. */
export const hold = (from: number, to: number): [number, number, number, number] => [from - 40, from + 20, to - 40, to + 10];
