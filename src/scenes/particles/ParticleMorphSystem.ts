import * as THREE from "three";
import type { EnvironmentDefinition, PointCloud, Vec3 } from "@/types";
import { orderForMorph, computeDelays } from "@/scenes/transitions/correspondence";
import { MORPH_VERTEX, GLYPH_FRAGMENT } from "./shaders";
import { ATLAS_COLS, ATLAS_ROWS } from "./glyphs";
import { mulberry32 } from "@/utils/random";
import { clamp } from "@/utils/math";

export interface MorphSystemOptions {
  count: number;
  seed?: number;
  atlas: THREE.Texture;
  /** Base glyph size in px at 10 units depth on a 900px-tall viewport */
  size?: number;
}


/**
 * Reusable particle morphing engine.
 *
 * Holds a sequence of environments (all with the same particle count and group
 * budgets). `setStage(s)` with a float s ∈ [0, n-1] picks the pair
 * (floor(s), floor(s)+1) and the local progress, uploading A/B buffers only
 * when the pair changes. All motion happens in the vertex shader.
 *
 * Clouds are built lazily: the first pair at construction, neighbours of the
 * current pair during idle time, so a long chapter never blocks its boot.
 * Colour is not tied to environments: the owner sets it with `setPalette`.
 */
export class ParticleMorphSystem {
  readonly points: THREE.Points;
  readonly material: THREE.ShaderMaterial;
  private geometry: THREE.BufferGeometry;
  private defs: EnvironmentDefinition[];
  private baseSeed: number;
  private clouds: Array<PointCloud | undefined> = [];
  private delays: Array<Float32Array | undefined> = [];
  private idleHandle = 0;
  private seeds: Float32Array;
  private pair = -1;
  readonly count: number;

  constructor(environments: EnvironmentDefinition[], opts: MorphSystemOptions) {
    const { count, seed = 1977, atlas, size = 12 } = opts;
    this.count = count;
    this.defs = environments;
    this.baseSeed = seed;

    const rng = mulberry32(seed);
    this.seeds = Float32Array.from({ length: count }, () => rng());

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    this.geometry.setAttribute("aPosB", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    this.geometry.setAttribute("aGlyph", new THREE.BufferAttribute(new Float32Array(count * 4), 4));
    this.geometry.setAttribute("aMotion", new THREE.BufferAttribute(new Float32Array(count * 4), 4));
    this.geometry.setAttribute("aTag", new THREE.BufferAttribute(new Float32Array(count * 4), 4));
    // Bounding sphere large enough for every state + flight scatter; avoids culling surprises.
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, -3), 40);

    this.material = new THREE.ShaderMaterial({
      vertexShader: MORPH_VERTEX,
      fragmentShader: GLYPH_FRAGMENT,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uSpan: { value: 0.34 },
        uScatter: { value: 1 },
        uWind: { value: 0.3 },
        uMotion: { value: 1 },
        uSize: { value: size },
        uPixelRatio: { value: 1 },
        uViewportH: { value: 900 },
        uFade: { value: new THREE.Vector2(36, 60) },
        uVeil: { value: new THREE.Vector4(-1, -1, -1, -1) },
        uVeilStrength: { value: 0 },
        uCalm: { value: new THREE.Vector4(-1, -1, -1, -1) },
        uCalmStrength: { value: 0 },
        uAtlas: { value: atlas },
        uAtlasGrid: { value: new THREE.Vector2(ATLAS_COLS, ATLAS_ROWS) },
        uColor: { value: new THREE.Color() },
        uColorDeep: { value: new THREE.Color() },
        uOpacity: { value: 1 },
        uFocusA: { value: new THREE.Vector2(0, 0) },
        uFocusB: { value: new THREE.Vector2(0, 0) },
        uFocusAmt: { value: new THREE.Vector2(0, 0) },
        uFocusMix: { value: 0 },
        uPulse: { value: 0 },
        uSignal: { value: 0 },
        uHeart: { value: new THREE.Vector3(0, -100, 0) },
        uClock: { value: 0 },
        uFragment: { value: 0 },
        uOrder: { value: 0 },
      },
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.setStage(0);
  }

  get stageCount() {
    return this.defs.length;
  }

  /** Builds (once) and returns environment i. Deterministic per index. */
  getCloud(i: number): PointCloud {
    let cloud = this.clouds[i];
    if (!cloud) {
      cloud = orderForMorph(this.defs[i].build(this.count, this.baseSeed + i * 1013));
      this.clouds[i] = cloud;
    }
    return cloud;
  }

  private getDelays(i: number): Float32Array {
    let d = this.delays[i];
    if (!d) {
      d = computeDelays(this.getCloud(i), this.seeds);
      this.delays[i] = d;
    }
    return d;
  }

  /** Build the neighbours of pair i in idle time, one per callback. */
  private prewarm(i: number) {
    const todo = [i + 2, i - 1, i + 3].filter((k) => k >= 0 && k < this.defs.length && !this.clouds[k]);
    if (!todo.length || typeof window === "undefined") return;
    const idle: (cb: () => void) => number =
      "requestIdleCallback" in window ? (cb) => window.requestIdleCallback(cb, { timeout: 1500 }) : (cb) => window.setTimeout(cb, 120);
    const step = () => {
      const k = todo.shift();
      if (k === undefined) return;
      this.getDelays(k);
      if (todo.length) this.idleHandle = idle(step);
    };
    this.idleHandle = idle(step);
  }

  /** Particles: near glyphs take the dark tone, distant ones drift towards the light one. */
  setPalette(light: readonly number[], dark: readonly number[]) {
    const deep = this.material.uniforms.uColorDeep.value as THREE.Color;
    const c = this.material.uniforms.uColor.value as THREE.Color;
    deep.setRGB(dark[0], dark[1], dark[2]);
    c.setRGB(dark[0], dark[1], dark[2]).lerp(new THREE.Color(light[0], light[1], light[2]), 0.14);
  }

  private uploadPair(i: number) {
    const a = this.getCloud(i);
    const b = this.getCloud(Math.min(i + 1, this.defs.length - 1));
    const delay = this.getDelays(i);
    const n = this.count;

    const pos = this.geometry.getAttribute("position") as THREE.BufferAttribute;
    const posB = this.geometry.getAttribute("aPosB") as THREE.BufferAttribute;
    const glyph = this.geometry.getAttribute("aGlyph") as THREE.BufferAttribute;
    const motion = this.geometry.getAttribute("aMotion") as THREE.BufferAttribute;
    const tag = this.geometry.getAttribute("aTag") as THREE.BufferAttribute;
    const tg = tag.array as Float32Array;
    (pos.array as Float32Array).set(a.positions);
    (posB.array as Float32Array).set(b.positions);
    const g = glyph.array as Float32Array;
    const m = motion.array as Float32Array;
    for (let k = 0; k < n; k++) {
      g[k * 4] = a.glyphs[k];
      g[k * 4 + 1] = b.glyphs[k];
      g[k * 4 + 2] = a.sizes[k];
      g[k * 4 + 3] = b.sizes[k];
      m[k * 4] = a.flex[k];
      m[k * 4 + 1] = b.flex[k];
      m[k * 4 + 2] = this.seeds[k];
      m[k * 4 + 3] = delay[k];
      tg[k * 4] = a.regions[k];
      tg[k * 4 + 1] = b.regions[k];
      tg[k * 4 + 2] = a.paths[k];
      tg[k * 4 + 3] = b.paths[k];
    }
    pos.needsUpdate = posB.needsUpdate = glyph.needsUpdate = motion.needsUpdate = tag.needsUpdate = true;
    this.pair = i;
    this.prewarm(i);
  }

  /**
   * Anchor `name` at a fractional stage, interpolated between neighbouring
   * environments that define it (null when neither does).
   */
  anchorAt(name: string, s: number, out: Vec3 = [0, 0, 0]): Vec3 | null {
    const last = this.defs.length - 1;
    const c = clamp(s, 0, last);
    const i = Math.floor(c);
    const t = c - i;
    const a = this.defs[i]?.anchors?.[name];
    const b = this.defs[Math.min(i + 1, last)]?.anchors?.[name];
    if (!a && !b) return null;
    const pa = a ?? b!;
    const pb = b ?? a!;
    for (let k = 0; k < 3; k++) out[k] = pa[k] + (pb[k] - pa[k]) * t;
    return out;
  }

  /** s ∈ [0, stageCount-1]. Integer values show a settled environment. */
  setStage(s: number) {
    const last = this.defs.length - 1;
    const clamped = clamp(s, 0, last);
    let i = Math.floor(clamped);
    let local = clamped - i;
    if (i >= last) {
      i = Math.max(0, last - 1);
      local = last === 0 ? 0 : 1;
    }
    if (i !== this.pair) this.uploadPair(i);
    this.material.uniforms.uProgress.value = local;
  }

  dispose() {
    if (typeof window !== "undefined") {
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(this.idleHandle);
      window.clearTimeout(this.idleHandle);
    }
    this.geometry.dispose();
    this.material.dispose();
  }
}
