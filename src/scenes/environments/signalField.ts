/**
 * Chapter 02 · Threshold.
 * Between the street and the body: the world reduced to its vibration. One
 * bright wave at body height, a field of fainter parallel waves receding in
 * depth. A visual metaphor of sound, not a recorded signal — the same visual
 * language as the waveform instrument, at the scale of the scene.
 */
import type { EnvironmentDefinition } from "@/types";
import { composeEnvironment, apportion, type Part } from "@/scenes/particles/compose";
import { G } from "@/scenes/particles/glyphs";
import { ellipsoid } from "@/scenes/particles/samplers";
import { mulberry32 } from "@/utils/random";

const MID_Y = 4.6;
const HALF = 7.5;

/** A wave in x, bell-shaped envelope, a few summed partials. */
function waveY(x: number, amp: number, phase: number) {
  const u = x / HALF;
  const env = Math.exp(-u * u * 2.4);
  return amp * env * (Math.sin(x * 1.7 + phase) * 0.62 + Math.sin(x * 3.9 + phase * 1.7) * 0.26 + Math.sin(x * 8.3 + phase * 0.6) * 0.12);
}

function signalParts(): Part[] {
  return [
    {
      // the field: parallel waves receding in depth
      group: "surround",
      weight: 100,
      style: { glyphs: [[G.dot, 0.75], [G.colon, 0.25]], size: [0.65, 0.95], flex: 0.25 },
      sample: (n, emit, rng) => {
        const lines = 26;
        const per = apportion(n, Array.from({ length: lines }, (_, i) => 1 - i / (lines * 1.4)));
        for (let i = 0; i < lines; i++) {
          const z = 2.5 - i * 0.55;
          const amp = 1.4 * Math.exp(-i * 0.08);
          const y0 = MID_Y - 0.6 - i * 0.12;
          for (let k = 0; k < per[i]; k++) {
            const x = (rng() * 2 - 1) * (HALF + i * 0.3);
            emit(x, y0 + waveY(x, amp, i * 0.45), z + (rng() - 0.5) * 0.05);
          }
        }
      },
    },
    {
      // the main wave: three tight strands, like the instrument below
      group: "core",
      weight: 100,
      style: { glyphs: [[G.dash, 0.4], [G.dot, 0.3], [G.colon, 0.3]], size: [0.8, 1.1], flex: 0.2 },
      sample: (n, emit, rng) => {
        const per = apportion(n, [1, 0.7, 0.5, 0.35]);
        per.forEach((m, layer) => {
          for (let k = 0; k < m; k++) {
            const x = (rng() * 2 - 1) * HALF;
            const y = MID_Y + waveY(x, 2.4 * (1 - layer * 0.18), layer * 0.35);
            emit(x, y + (rng() - 0.5) * 0.03, 3.2 - layer * 0.25, layer === 0 && Math.abs(x) < 0.2 ? G.plus : undefined);
          }
        });
      },
    },
    {
      group: "atmosphere",
      weight: 100,
      style: { glyphs: [[G.dot, 1]], size: [0.5, 0.75], flex: 1.5 },
      sample: (n, emit, rng) => ellipsoid(n, emit, rng, [0, MID_Y, -3], [10, 4, 6], 0.1),
    },
  ];
}

export const signalField: EnvironmentDefinition = {
  id: "signalField",
  build(count, seed) {
    return composeEnvironment(mulberry32(seed), count, signalParts());
  },
};
