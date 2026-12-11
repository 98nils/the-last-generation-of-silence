export type Vec3 = [number, number, number];

/**
 * Morph groups give particle correspondence a semantic backbone.
 * Every environment fills every group with the same particle budget, so
 * particle i of group g in one environment always maps to particle i of
 * group g in the next one (e.g. forest → shelves, cabin → reading table).
 */
export type MorphGroup = "core" | "surround" | "atmosphere";

export const MORPH_GROUP_ORDER: readonly MorphGroup[] = ["core", "surround", "atmosphere"];

/** A sampled environment, ready to be uploaded as GPU attributes. */
export interface PointCloud {
  count: number;
  /** xyz per particle */
  positions: Float32Array;
  /** glyph atlas index per particle */
  glyphs: Float32Array;
  /** relative glyph size per particle (≈ 0.6 – 1.4) */
  sizes: Float32Array;
  /** how much the particle responds to wind / organic motion (0 = rigid) */
  flex: Float32Array;
  /** MorphGroup index per particle (see MORPH_GROUP_ORDER) */
  groups: Uint8Array;
  /**
   * Anatomical region per particle (see REGION in scenes/anatomy/regions.ts);
   * 0 = untagged (every Chapter 01 environment). Drives highlighting.
   */
  regions: Float32Array;
  /**
   * Position along a pathway: integer part = path id, fraction = distance
   * from the origin (0..1). Signals and waves travel along it in the shader.
   */
  paths: Float32Array;
}

export interface EnvironmentDefinition {
  id: string;
  /** Builds exactly `count` particles. Deterministic for a given seed. */
  build: (count: number, seed: number) => PointCloud;
  /** Named points of interest in world space (marker anchors, heart centre…). */
  anchors?: Record<string, Vec3>;
}

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

/** Everything the WebGL stage needs for one frame. */
export interface StageState {
  /** Float index into the environment sequence (0 = first, 1 = second…). */
  stage: number;
  camera: CameraPose;
  /** Illustrative sound level in dB(A), drives the waveform */
  dB: number;
  /** 0..1 wind / organic motion amount on flexible particles */
  wind: number;
  /** 0..1 how widely particles scatter while travelling */
  scatter: number;
  /** dB value that picks the colour pair (palette.ts); Chapter 01 uses dB itself */
  tone: number;
  /** 0..1 waveform intensity (visual metaphor) */
  wave: number;
  /** 0..1 rhythmic pulse shared by the heart and the waveform (visual metaphor) */
  pulse: number;
  /** 0..1 signals travelling along pathways (nerves, network, cochlea) */
  signal: number;
  /**
   * Region highlight between two keyframes: id ranges [lo, hi] for each side,
   * their strengths, and the cross-fade between them.
   */
  focusA: [number, number];
  focusB: [number, number];
  focusAmt: [number, number];
  focusMix: number;
  /** 0..1 neutral "ink" identity of chapters 02–04 (0 = the dB palette of Chapter 01) */
  ink: number;
  /** 0..1 cognitive fragmentation (Chapter 03): reactive jitter, broken waveform */
  fragment: number;
  /** 0..1 order and stillness (Chapters 03–04): slower motion, a cleaner waveform */
  order: number;
}

/** A neutral state; every field set. */
export function emptyStageState(): StageState {
  return {
    stage: 0,
    dB: 10,
    wind: 0,
    scatter: 1,
    camera: { position: [0, 0, 0], target: [0, 0, 0] },
    tone: 10,
    wave: 10 / 120,
    pulse: 0,
    signal: 0,
    focusA: [0, 0],
    focusB: [0, 0],
    focusAmt: [0, 0],
    focusMix: 0,
    ink: 0,
    fragment: 0,
    order: 0,
  };
}
