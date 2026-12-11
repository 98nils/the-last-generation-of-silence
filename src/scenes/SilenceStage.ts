import * as THREE from "three";
import type { EnvironmentDefinition, StageState } from "@/types";
import { ParticleMorphSystem } from "@/scenes/particles/ParticleMorphSystem";
import { WaveformSystem } from "@/scenes/waveform/WaveformSystem";
import { createGlyphAtlasCanvas } from "@/scenes/particles/glyphs";
import { damp, smoothstep } from "@/utils/math";

export interface StageOptions {
  canvas: HTMLCanvasElement;
  environments: EnvironmentDefinition[];
  particleCount: number;
  waveformCols: number;
  fontFamily: string;
  reducedMotion: boolean;
  maxPixelRatio?: number;
}

/**
 * One WebGL context, two scenes:
 *   1. the environment particles, full viewport
 *   2. the waveform, rendered with a scissor into a rect that a DOM slot defines
 * No React in here: the owner pushes a StageState each frame.
 */
export interface ScreenRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export class SilenceStage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(35, 1, 0.1, 120);
  readonly morph: ParticleMorphSystem;
  readonly wave: WaveformSystem;
  private atlas: THREE.CanvasTexture;
  private waveRect: { x: number; y: number; w: number; h: number } | null = null;
  private size = { w: 1, h: 1 };
  private pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  private lookAt = new THREE.Vector3();
  private reducedMotion: boolean;
  private time = 0;
  /** ambient clocks: slow down with order, speed up with fragmentation (no phase jumps) */
  private clock = 0;
  private waveClock = 0;
  private wavePointer = { u: 0, s: 0, target: 0 };
  private maxPixelRatio: number;
  private heart: [number, number, number] = [0, 0, 0];
  private projected = new THREE.Vector3();
  private softColor = new THREE.Color();

  constructor(opts: StageOptions) {
    this.reducedMotion = opts.reducedMotion;
    this.maxPixelRatio = opts.maxPixelRatio ?? 1.75;
    this.renderer = new THREE.WebGLRenderer({
      canvas: opts.canvas,
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;

    this.atlas = new THREE.CanvasTexture(createGlyphAtlasCanvas(opts.fontFamily));
    this.atlas.generateMipmaps = true;
    this.atlas.minFilter = THREE.LinearMipmapLinearFilter;
    this.atlas.magFilter = THREE.LinearFilter;
    this.atlas.anisotropy = 1;

    this.morph = new ParticleMorphSystem(opts.environments, { count: opts.particleCount, atlas: this.atlas });
    this.scene.add(this.morph.points);
    this.morph.material.uniforms.uMotion.value = opts.reducedMotion ? 0 : 1;

    this.wave = new WaveformSystem({ atlas: this.atlas, cols: opts.waveformCols });
    this.wave.material.uniforms.uMotion.value = opts.reducedMotion ? 0.25 : 1;
  }

  resize(w: number, h: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, this.maxPixelRatio);
    this.size = { w, h };
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const u = this.morph.material.uniforms;
    u.uPixelRatio.value = dpr;
    u.uViewportH.value = h;
    this.wave.material.uniforms.uPixelRatio.value = dpr;
  }

  /** Rect in CSS pixels relative to the viewport (from getBoundingClientRect). */
  setWaveformRect(rect: { left: number; top: number; width: number; height: number } | null) {
    if (!rect || rect.width < 4 || rect.height < 4) {
      this.waveRect = null;
      return;
    }
    this.waveRect = { x: rect.left, y: this.size.h - rect.top - rect.height, w: rect.width, h: rect.height };
    this.wave.resize(rect.width, rect.height);
  }

  /**
   * Fade particles behind a text block. `rect` in CSS px (getBoundingClientRect),
   * strength 0..1 (usually the text's own opacity × a ceiling).
   */
  /** Particles recede behind the active text block (CSS px rect). */
  setVeil(rect: ScreenRect | null, strength: number) {
    this.setRectUniform("uVeil", "uVeilStrength", rect, strength);
  }

  /** Same, for fixed instruments such as the dB scale and its labels. */
  setCalm(rect: ScreenRect | null, strength: number) {
    this.setRectUniform("uCalm", "uCalmStrength", rect, strength);
  }

  private setRectUniform(rectName: string, strengthName: string, rect: ScreenRect | null, strength: number) {
    const u = this.morph.material.uniforms;
    if (!rect || rect.right <= rect.left) {
      u[strengthName].value = 0;
      return;
    }
    const { w, h } = this.size;
    (u[rectName].value as THREE.Vector4).set(
      (rect.left / w) * 2 - 1,
      1 - (rect.bottom / h) * 2,
      (rect.right / w) * 2 - 1,
      1 - (rect.top / h) * 2,
    );
    u[strengthName].value = strength;
  }

  /** Colour pair for the current intensity (see src/data/palette.ts). */
  setPalette(light: readonly number[], dark: readonly number[], soft?: readonly number[]) {
    this.morph.setPalette(light, dark);
    if (soft) this.softColor.setRGB(soft[0], soft[1], soft[2]);
    else this.softColor.copy(this.morph.material.uniforms.uColor.value as THREE.Color);
  }

  setPointer(nx: number, ny: number) {
    this.pointer.x = nx;
    this.pointer.y = ny;
  }

  /**
   * Cursor or touch near the waveform: `clientX/Y` in CSS px. The ribbon lifts
   * a small ripple where the pointer passes; it fades out when the pointer rests.
   */
  pokeWave(clientX: number, clientY: number) {
    const r = this.waveRect;
    if (!r) return;
    const top = this.size.h - r.y - r.h;
    const u = ((clientX - r.x) / r.w) * 2 - 1;
    const dy = clientY < top ? top - clientY : Math.max(0, clientY - (top + r.h));
    this.wavePointer.u = Math.max(-1.2, Math.min(1.2, u));
    this.wavePointer.target = Math.abs(u) > 1.15 ? 0 : 1 - Math.min(1, dy / Math.max(160, r.h * 2.2)) * 0.75;
  }

  update(state: StageState, dt: number) {
    this.time += dt;
    const mu = this.morph.material.uniforms;
    mu.uTime.value = this.time;
    this.clock += dt * (1 - 0.6 * state.order);
    mu.uClock.value = this.clock;
    mu.uFragment.value = state.fragment;
    mu.uOrder.value = state.order;
    mu.uWind.value = state.wind;
    mu.uScatter.value = state.scatter;
    this.morph.setStage(state.stage);
    (mu.uFocusA.value as THREE.Vector2).set(state.focusA[0], state.focusA[1]);
    (mu.uFocusB.value as THREE.Vector2).set(state.focusB[0], state.focusB[1]);
    (mu.uFocusAmt.value as THREE.Vector2).set(state.focusAmt[0], state.focusAmt[1]);
    mu.uFocusMix.value = state.focusMix;
    mu.uPulse.value = state.pulse;
    mu.uSignal.value = state.signal;
    const heart = this.morph.anchorAt("heart", state.stage, this.heart);
    (mu.uHeart.value as THREE.Vector3).set(heart ? heart[0] : 0, heart ? heart[1] : -100, heart ? heart[2] : 0);

    // Camera: keyframed pose + a very small pointer parallax and idle drift.
    const p = this.pointer;
    if (!this.reducedMotion) {
      p.sx = damp(p.sx, p.x, 2.2, dt);
      p.sy = damp(p.sy, p.y, 2.2, dt);
    }
    const drift = this.reducedMotion ? 0 : Math.sin(this.time * 0.11) * 0.18;
    const [px, py, pz] = state.camera.position;
    const [rawTx, ty, tz] = state.camera.target;
    // Composition is authored for landscape (object right of the text column).
    // On portrait screens: centre the object, pull back, and lift it above the HUD.
    const aspect = this.size.w / this.size.h;
    const landscape = smoothstep(0.7, 1.25, aspect);
    const tx = rawTx * landscape;
    const pull = aspect < 1 ? Math.min(1.8, 1 + (1 - aspect) * 1.2) : 1;
    if (landscape < 1) {
      const { w, h } = this.size;
      this.camera.setViewOffset(w, h, 0, h * 0.09 * (1 - landscape), w, h);
    } else if (this.camera.view?.enabled) {
      this.camera.clearViewOffset();
    }
    this.camera.position.set(
      tx + (px - tx) * pull + p.sx * 0.45 + drift,
      ty + (py - ty) * pull + p.sy * 0.25,
      tz + (pz - tz) * pull,
    );
    this.lookAt.set(tx, ty, tz);
    this.camera.lookAt(this.lookAt);

    const wu = this.wave.material.uniforms;
    this.waveClock += dt * (1 + 0.9 * state.fragment - 0.5 * state.order);
    wu.uTime.value = this.waveClock;
    wu.uBeatTime.value = this.time;
    wu.uFragment.value = state.fragment;
    wu.uOrder.value = state.order;
    const wp = this.wavePointer;
    wp.s = this.reducedMotion ? 0 : damp(wp.s, wp.target, 3, dt);
    wp.target = Math.max(0, wp.target - dt * 0.6);
    (wu.uPointer.value as THREE.Vector2).set(wp.u, wp.s);
    wu.uPulse.value = state.pulse;
    wu.uIntensity.value = Math.min(1, Math.max(0, state.wave));
    // far strands take the light accent, near ones the deep colour
    this.wave.setColor(this.softColor, mu.uColorDeep.value as THREE.Color);
  }

  /**
   * Screen position (CSS px) of a named anchor at the current stage, or null
   * when no environment defines it or it sits behind the camera.
   */
  projectAnchor(name: string, stage: number, out: { x: number; y: number }): boolean {
    const a = this.morph.anchorAt(name, stage, this.heart.slice() as [number, number, number]);
    if (!a) return false;
    const v = this.projected.set(a[0], a[1], a[2]).project(this.camera);
    if (v.z > 1) return false;
    out.x = (v.x * 0.5 + 0.5) * this.size.w;
    out.y = (1 - (v.y * 0.5 + 0.5)) * this.size.h;
    return true;
  }

  render() {
    const r = this.renderer;
    const { w, h } = this.size;
    r.setScissorTest(false);
    r.setViewport(0, 0, w, h);
    r.clear(true, true, false);
    r.render(this.scene, this.camera);

    if (this.waveRect) {
      const { x, y, w: ww, h: wh } = this.waveRect;
      r.setViewport(x, y, ww, wh);
      r.setScissor(x, y, ww, wh);
      r.setScissorTest(true);
      r.render(this.wave.scene, this.wave.camera);
      r.setScissorTest(false);
    }
  }

  dispose() {
    this.morph.dispose();
    this.wave.dispose();
    this.atlas.dispose();
    this.renderer.dispose();
  }
}
