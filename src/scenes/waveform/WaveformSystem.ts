import * as THREE from "three";
import { SIMPLEX_NOISE_GLSL, GLYPH_FRAGMENT, BEAT_GLSL } from "@/scenes/particles/shaders";
import { ATLAS_COLS, ATLAS_ROWS } from "@/scenes/particles/glyphs";

/**
 * Persistent particle waveform — a VISUAL METAPHOR for sound intensity.
 * It is not an acoustic recording and not a spectrum: amplitude and
 * complexity grow with the illustrative dB level, nothing more.
 *
 * Layout: COLS columns × LAYERS ribbons receding in depth.
 * The glyph of each particle encodes local displacement (. : + *).
 */
const WAVE_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uIntensity;  // 0..1 (≈ dB / 120)
uniform float uMotion;
uniform float uSize;
uniform float uPixelRatio;
uniform float uLayers;
uniform float uPulse;      // 0..1: the swell follows the heart rhythm (Chapter 02)
uniform float uBeatTime;   // the stage clock, so both rhythms stay in phase
uniform float uFragment;   // 0..1 Chapter 03: the ribbon breaks into shifted segments
uniform float uOrder;      // 0..1 Chapter 04: the ribbon settles into one clean, slow wave
uniform vec2 uPointer;     // x: position along the ribbon (-1..1), y: strength (cursor / touch)

attribute float aSeed;

varying float vGlyph;
varying float vAlpha;
varying float vDepth;
varying float vEmph;

${SIMPLEX_NOISE_GLSL}
${BEAT_GLSL}

void main() {
  float u = position.x;              // -1..1 along the waveform
  float layer = position.z;          // 0..uLayers-1
  float L = layer / max(uLayers - 1.0, 1.0);
  float I = uIntensity;
  float t = uTime * uMotion;

  // envelope: tapered ends, a slow travelling swell
  float env = smoothstep(1.0, 0.55, abs(u)) * (0.75 + 0.25 * sin(u * 2.0 - t * 0.6 + L * 1.4));

  float f = 2.0 + I * 9.0;
  float y = sin(u * f * 3.14159 + t * (0.8 + I * 2.6) + L * 0.9) * 0.55
          + sin(u * f * 2.31 * 3.14159 - t * (1.1 + I * 3.4) + L * 1.7) * 0.35 * smoothstep(0.15, 0.6, I)
          + snoise(vec3(u * (2.0 + I * 9.0), L * 0.8, t * (0.25 + I * 1.4))) * (0.25 + 0.75 * I);
  // at very high levels: sharp transients
  // reduced motion (uMotion < 1): no snapping — transients and shards hold still
  float snap = step(0.99, uMotion);
  float ts = t * snap;
  y += step(0.985 - I * 0.08, fract(sin(aSeed * 91.7 + floor(ts * 7.0)) * 43758.5)) * sign(y) * I * 0.8 * snap;

  // fragmentation: segments shift and swell out of step with each other
  float seg = floor((u + 1.0) * 6.5 + snoise(vec3(L * 2.0, floor(ts * 1.2) * 0.37, 1.0)) * 0.9);
  float sh = fract(sin(seg * 12.9898 + floor(ts * 1.8) * 78.233 + L * 3.1) * 43758.5453) - 0.5;
  y += sh * uFragment * 1.1;
  y *= 1.0 + uFragment * 0.7 * sin(seg * 3.7 + ts * 2.6);

  float amp = 0.035 + 0.965 * pow(I, 1.25);
  // heart rhythm: each beat swells the ribbon from the centre outwards
  float bt = beat(uBeatTime - abs(u) * 0.18) * uPulse * uMotion;
  y *= amp * env * (1.0 + bt * 1.6);
  y += bt * 0.16 * env * sin(u * 9.0 + L * 1.3);

  // order: every layer converges on one slow, clean wave
  float clean = sin(u * 2.5 * 3.14159 + t * 0.45 + L * 0.25) * (0.16 + 0.1 * I) * smoothstep(1.0, 0.6, abs(u));
  y = mix(y, clean, uOrder * 0.9);

  // the cursor (or a finger) lifts a small ripple where it passes
  float near = exp(-pow((u - uPointer.x) / 0.13, 2.0)) * uPointer.y;
  y += near * 0.22 * sin(u * 30.0 - t * 6.0 + L * 0.8) * (0.6 + 0.4 * (1.0 - L));

  vec3 p = vec3(u * 2.7 + sh * uFragment * 0.12, y * 0.95, (L - 0.5) * 1.3 * (1.0 - 0.55 * uOrder));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float m = abs(y);
  vGlyph = m < 0.07 ? 0.0 : (m < 0.2 ? 1.0 : (m < 0.42 ? 2.0 : 3.0));
  gl_PointSize = uSize * uPixelRatio * (1.0 + m * 0.6) * (6.0 / -mv.z);
  vAlpha = mix(1.0, 0.22, L);
  vDepth = L;
  vEmph = 0.0;
}
`;

export interface WaveformOptions {
  atlas: THREE.Texture;
  cols: number;
  layers?: number;
}

export class WaveformSystem {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(26, 4, 0.1, 50);
  readonly material: THREE.ShaderMaterial;
  private geometry: THREE.BufferGeometry;

  constructor({ atlas, cols, layers = 6 }: WaveformOptions) {
    const n = cols * layers;
    const pos = new Float32Array(n * 3);
    const seeds = new Float32Array(n);
    let k = 0;
    for (let l = 0; l < layers; l++) {
      for (let c = 0; c < cols; c++) {
        pos[k * 3] = (c / (cols - 1)) * 2 - 1;
        pos[k * 3 + 1] = 0;
        pos[k * 3 + 2] = l;
        seeds[k] = Math.random();
        k++;
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader: WAVE_VERTEX,
      fragmentShader: GLYPH_FRAGMENT,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.08 },
        uMotion: { value: 1 },
        uSize: { value: 7 },
        uPixelRatio: { value: 1 },
        uLayers: { value: layers },
        uPulse: { value: 0 },
        uBeatTime: { value: 0 },
        uFragment: { value: 0 },
        uOrder: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uAtlas: { value: atlas },
        uAtlasGrid: { value: new THREE.Vector2(ATLAS_COLS, ATLAS_ROWS) },
        uColor: { value: new THREE.Color() },
        uColorDeep: { value: new THREE.Color() },
        uOpacity: { value: 1 },
      },
    });
    const points = new THREE.Points(this.geometry, this.material);
    points.frustumCulled = false;
    this.scene.add(points);
    this.camera.position.set(0, 1.25, 7.2);
    this.camera.lookAt(0, -0.1, 0);
  }

  /** Fit the waveform width to the slot aspect. */
  resize(width: number, height: number) {
    // glyph size follows the slot height (designed at 104px)
    this.material.uniforms.uSize.value = 7 * Math.min(1, Math.max(0.55, height / 104));
    const aspect = width / Math.max(height, 1);
    this.camera.aspect = aspect;
    const halfW = 2.85;
    const dist = halfW / (Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * aspect);
    this.camera.position.set(0, dist * 0.17, dist);
    this.camera.lookAt(0, -0.05, 0);
    this.camera.updateProjectionMatrix();
  }

  setColor(color: THREE.Color, deep: THREE.Color) {
    (this.material.uniforms.uColor.value as THREE.Color).copy(color);
    (this.material.uniforms.uColorDeep.value as THREE.Color).copy(deep);
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
