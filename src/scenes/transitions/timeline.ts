import type { StageState, Vec3 } from "@/types";
import { emptyStageState } from "@/types";
import { clamp, easeInOutCubic, lerp } from "@/utils/math";

const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** One resting point of the scroll choreography (progress `at` in 0..1). */
export interface Keyframe {
  at: number;
  stage: number;
  dB: number;
  wind: number;
  scatter: number;
  camera: { position: Vec3; target: Vec3 };
  /** dB that picks the colour pair; defaults to dB */
  tone?: number;
  /** waveform intensity 0..1; defaults to dB / 120 */
  wave?: number;
  pulse?: number;
  signal?: number;
  /** highlighted region id range [lo, hi] and its strength */
  focus?: [number, number];
  focusAmt?: number;
  /** neutral identity (chapters 02–04), fragmentation and order — all 0..1 */
  ink?: number;
  fragment?: number;
  order?: number;
}

/**
 * Samples the keyframe table at progress p (0..1).
 * Segments are eased (in-out cubic) so each keyframe is a resting point.
 * `out` is reused to avoid per-frame allocation in the render loop.
 */
export function sampleTimeline(keys: Keyframe[], p: number, out?: StageState): StageState {
  const x = clamp(p, keys[0].at, keys[keys.length - 1].at);
  let i = 0;
  while (i < keys.length - 2 && x > keys[i + 1].at) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const t = easeInOutCubic(clamp((x - a.at) / (b.at - a.at || 1)));
  // The morph itself is linear in scroll: the shader applies its own easing per particle.
  const tStage = clamp((x - a.at) / (b.at - a.at || 1));

  const s: StageState = out ?? emptyStageState();
  s.stage = lerp(a.stage, b.stage, tStage);
  s.dB = lerp(a.dB, b.dB, t);
  s.wind = lerp(a.wind, b.wind, t);
  s.scatter = lerp(a.scatter, b.scatter, t);
  s.camera.position = lerp3(a.camera.position, b.camera.position, t);
  s.camera.target = lerp3(a.camera.target, b.camera.target, t);
  s.tone = lerp(a.tone ?? a.dB, b.tone ?? b.dB, t);
  s.wave = lerp(a.wave ?? a.dB / 120, b.wave ?? b.dB / 120, t);
  s.pulse = lerp(a.pulse ?? 0, b.pulse ?? 0, t);
  s.signal = lerp(a.signal ?? 0, b.signal ?? 0, t);
  s.focusA = a.focus ?? [0, 0];
  s.focusB = b.focus ?? [0, 0];
  s.focusAmt = [a.focusAmt ?? 0, b.focusAmt ?? 0];
  s.focusMix = t;
  // the identity colour shifts with the morph itself, not the eased camera
  s.ink = lerp(a.ink ?? 0, b.ink ?? 0, tStage);
  s.fragment = lerp(a.fragment ?? 0, b.fragment ?? 0, t);
  s.order = lerp(a.order ?? 0, b.order ?? 0, t);
  return s;
}
