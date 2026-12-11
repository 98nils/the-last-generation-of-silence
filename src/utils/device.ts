/** Testing switches in the URL: `?render=ascii` forces the fallback, `?motion=reduce` forces reduced motion. */
function query(key: string): string | null {
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch {
    return null;
  }
}

export function hasWebGL(): boolean {
  if (query("render") === "ascii") return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return query("motion") === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type DeviceTier = "low" | "mid" | "high";

export interface RenderBudget {
  tier: DeviceTier;
  particles: number;
  waveformCols: number;
  maxPixelRatio: number;
}

/**
 * Particle budget from viewport and a coarse hardware hint.
 * `?particles=N` in the URL overrides it (useful for performance testing).
 */
export function getRenderBudget(): RenderBudget {
  const w = window.innerWidth;
  const cores = navigator.hardwareConcurrency || 4;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  let tier: DeviceTier = "high";
  if (w < 700 || (coarse && cores <= 4)) tier = "low";
  else if (w < 1100 || cores <= 4) tier = "mid";

  const base: Record<DeviceTier, RenderBudget> = {
    low: { tier: "low", particles: 14000, waveformCols: 120, maxPixelRatio: 1.5 },
    mid: { tier: "mid", particles: 22000, waveformCols: 170, maxPixelRatio: 1.75 },
    high: { tier: "high", particles: 30000, waveformCols: 220, maxPixelRatio: 2 },
  };
  const budget = { ...base[tier] };
  const override = Number(new URLSearchParams(window.location.search).get("particles"));
  if (override > 1000 && override < 300000) budget.particles = Math.round(override);
  return budget;
}
