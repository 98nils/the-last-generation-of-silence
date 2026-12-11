/**
 * Colour follows sound intensity — in Chapter 01 only.
 *
 * Chapters 02–04 leave the sound world and take a neutral "ink" identity
 * (ground #EEEDE8, particles in the text ink): StageState.ink blends towards it
 * during the siren → wave-field morph (user decision, 2026-12-10).
 *
 * Five regimes, each a pair: `light` tints the page ground, `dark` colours the
 * particles, the waveform and the accents. Text ink (#42413C) never changes.
 * Between regimes the colours blend over ±BLEND dB, so a settled level always
 * shows its regime's pure pair and the shift happens during the morph.
 *
 * Boundaries are anchored on the health references used in the chapter:
 * 35 dB (just above WHO's 30–35 dB(A) indoor values), 65 dB (normal
 * conversation, NIDCD 60–70 dBA), 85 dBA (NIDCD risk threshold) and 105 dB
 * (Purdue: average pain threshold around 110 dB).
 */
import { hexToRgb } from "@/utils/math";
import type { Localized } from "@/i18n";

export type RegimeId = "quiet" | "moderate" | "loud" | "very-loud" | "extreme";

export interface Regime {
  id: RegimeId;
  name: Localized;
  /** lower bound in dB (inclusive); the first regime starts at 0 */
  from: number;
  light: string;
  dark: string;
  /** light accent: secondary waveform strands, dB-scale bands */
  soft: string;
}

export const REGIMES: Regime[] = [
  { id: "quiet", name: { en: "Quiet", fr: "Calme" }, from: 0, light: "#E6EFF7", dark: "#345A7A", soft: "#A9C6DF" },
  { id: "moderate", name: { en: "Moderate", fr: "Modéré" }, from: 35, light: "#E8EFE9", dark: "#4D7157", soft: "#B2C9B7" },
  { id: "loud", name: { en: "Loud", fr: "Fort" }, from: 65, light: "#FFF2CF", dark: "#A87916", soft: "#E8C66E" },
  { id: "very-loud", name: { en: "Very loud", fr: "Très fort" }, from: 85, light: "#F9E6D8", dark: "#A85D37", soft: "#E3AA84" },
  { id: "extreme", name: { en: "Extreme", fr: "Extrême" }, from: 105, light: "#F3E1E5", dark: "#99495D", soft: "#D9A0AC" },
];

export const BLEND = 5;

/** Neutral identity of chapters 02–04: paper ground, ink particles. */
export const NEUTRAL = { light: "#EEEDE8", dark: "#42413C", soft: "#B9B7AE" } as const;

export function regimeAt(dB: number): Regime {
  let r = REGIMES[0];
  for (const reg of REGIMES) if (dB >= reg.from) r = reg;
  return r;
}

export interface Palette {
  light: [number, number, number];
  dark: [number, number, number];
  soft: [number, number, number];
}

const RGB = REGIMES.map((r) => ({ light: hexToRgb(r.light), dark: hexToRgb(r.dark), soft: hexToRgb(r.soft) }));
const NEUTRAL_RGB = { light: hexToRgb(NEUTRAL.light), dark: hexToRgb(NEUTRAL.dark), soft: hexToRgb(NEUTRAL.soft) };

const mix3 = (a: number[], b: number[], t: number, out: number[]) => {
  for (let k = 0; k < 3; k++) out[k] = a[k] + (b[k] - a[k]) * t;
};

/** Colour pair for a dB value, blended smoothly across regime boundaries. */
export function paletteAt(dB: number, out: Palette = { light: [0, 0, 0], dark: [0, 0, 0], soft: [0, 0, 0] }, ink = 0): Palette {
  mix3(RGB[0].light, RGB[0].light, 0, out.light);
  mix3(RGB[0].dark, RGB[0].dark, 0, out.dark);
  mix3(RGB[0].soft, RGB[0].soft, 0, out.soft);
  for (let i = 1; i < REGIMES.length; i++) {
    const b = REGIMES[i].from;
    const x = Math.min(1, Math.max(0, (dB - (b - BLEND)) / (2 * BLEND)));
    const t = x * x * (3 - 2 * x);
    if (t <= 0) break;
    mix3(out.light, RGB[i].light, t, out.light);
    mix3(out.dark, RGB[i].dark, t, out.dark);
    mix3(out.soft, RGB[i].soft, t, out.soft);
  }
  if (ink > 0) {
    const k = Math.min(1, ink);
    mix3(out.light, NEUTRAL_RGB.light, k, out.light);
    mix3(out.dark, NEUTRAL_RGB.dark, k, out.dark);
    mix3(out.soft, NEUTRAL_RGB.soft, k, out.soft);
  }
  return out;
}

export const toCss = (c: [number, number, number]) =>
  `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)})`;
