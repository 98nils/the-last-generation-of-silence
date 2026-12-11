/** Simplex 3D noise — Ashima Arts / Stefan Gustavson (MIT). */
export const SIMPLEX_NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

/**
 * Shared rhythm for the heart and the waveform: a soft double pulse
 * (≈ 63 per minute). A visual metaphor, never a cardiac measurement.
 */
export const BEAT_GLSL = /* glsl */ `
float beat(float t) {
  float f = fract(t * 1.05);
  return exp(-pow((f - 0.06) / 0.045, 2.0)) + 0.55 * exp(-pow((f - 0.3) / 0.06, 2.0));
}
float hash11(float n) { return fract(sin(n * 127.1) * 43758.5453); }
`;

/**
 * Morph vertex shader.
 * position = state A, aPosB = state B. Each particle has its own delay, so the
 * transformation travels through the object as a front rather than all at once.
 * While in flight, particles collapse to "." and follow a noise-bent arc.
 */
export const MORPH_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uProgress;
uniform float uSpan;
uniform float uScatter;
uniform float uWind;
uniform float uMotion;
uniform float uSize;
uniform float uPixelRatio;
uniform float uViewportH;
uniform vec2 uFade;
uniform vec4 uVeil;          // NDC rect (x0, y0, x1, y1) kept calm behind typography
uniform float uVeilStrength;
uniform vec4 uCalm;          // second NDC rect: fixed instruments (dB scale and its labels)
uniform float uCalmStrength;
// anatomy (Chapter 02); all neutral in Chapter 01
uniform vec2 uFocusA;        // highlighted region id range on the incoming side
uniform vec2 uFocusB;        // … and on the outgoing side
uniform vec2 uFocusAmt;      // strength of each side
uniform float uFocusMix;     // cross-fade A → B
uniform float uPulse;        // heart rhythm amount
uniform float uSignal;       // signals travelling along pathways
uniform vec3 uHeart;         // heart centre (world)
// mind & solution (Chapters 03–04)
uniform float uClock;        // ambient clock: runs slower as order rises (no phase jumps)
uniform float uFragment;     // 0..1 reactive fragmentation
uniform float uOrder;        // 0..1 stillness: idle motion settles

attribute vec3 aPosB;
attribute vec4 aGlyph;   // glyphA, glyphB, sizeA, sizeB
attribute vec4 aMotion;  // flexA, flexB, seed, delay
attribute vec4 aTag;     // regionA, regionB, pathA, pathB

varying float vGlyph;
varying float vAlpha;
varying float vDepth;
varying float vEmph;

${SIMPLEX_NOISE_GLSL}
${BEAT_GLSL}

float inRange(vec2 r, float region) {
  return step(0.5, region) * step(r.x - 0.5, region) * step(region, r.y + 0.5);
}

float rectMask(vec4 r, vec2 ndc) {
  float inX = smoothstep(r.x - 0.12, r.x + 0.05, ndc.x) * (1.0 - smoothstep(r.z - 0.05, r.z + 0.18, ndc.x));
  float inY = smoothstep(r.y - 0.12, r.y + 0.05, ndc.y) * (1.0 - smoothstep(r.w - 0.05, r.w + 0.12, ndc.y));
  return inX * inY;
}

void main() {
  float seed = aMotion.z;
  float delay = aMotion.w;

  float t = clamp((uProgress - delay * (1.0 - uSpan)) / uSpan, 0.0, 1.0);
  float e = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);   // smootherstep
  float flight = sin(3.14159265 * e);

  vec3 a = position;
  vec3 b = aPosB;
  float dist = length(b - a);
  vec3 p = mix(a, b, e);

  // travelling arc: neighbours share one noise-bent path, so particles fly in
  // coherent streams rather than as a cloud; a small per-particle offset gives
  // each stream its thickness
  vec3 q = a * 0.11 + vec3(seed * 0.9);
  vec3 n = vec3(snoise(q), snoise(q + vec3(31.4, 0.0, 0.0)), snoise(q + vec3(0.0, 47.2, 0.0)));
  float bend = 0.25 + min(dist, 16.0) * 0.16;
  p += n * flight * bend * uScatter;
  p.y += flight * (0.15 + min(dist, 16.0) * 0.07) * uScatter;

  float tt = uClock * uMotion;

  // ── anatomy: region emphasis, heart rhythm, travelling signals ──
  float region = e < 0.5 ? aTag.x : aTag.y;
  float path = e < 0.5 ? aTag.z : aTag.w;
  float settled = 1.0 - flight;
  float hi = mix(inRange(uFocusA, region) * uFocusAmt.x, inRange(uFocusB, region) * uFocusAmt.y, uFocusMix);
  float dim = mix(uFocusAmt.x, uFocusAmt.y, uFocusMix);

  float isHeart = step(9.5, region) * step(region, 11.5);
  float hb = beat(uTime) * uPulse * uMotion * settled;
  p += (p - uHeart) * isHeart * hb * (region < 10.5 ? 0.04 : 0.015) * smoothstep(6.0, 2.5, distance(p, uHeart));

  float along = fract(path);
  float pid = floor(path);
  float hasPath = step(0.0001, path);
  float ph = fract(along - tt * 0.32 - hash11(pid + 1.0));
  float sig = exp(-pow(ph / 0.03, 2.0)) + exp(-pow((1.0 - ph) / 0.03, 2.0));
  // the heart's conduction pathway fires once per beat, in phase with the pulse
  float hf = fract(uTime * 1.05) / 0.35;
  sig = isHeart > 0.5 ? exp(-pow((along - hf) / 0.06, 2.0)) * uPulse : sig;
  sig *= hasPath * uSignal * settled * uMotion;
  // the wave front shakes the structures it crosses (ear) — a few hundredths of a unit
  p += vec3(0.0, sin(tt * 40.0 + seed * 30.0), cos(tt * 37.0 + seed * 21.0)) * sig * 0.035;

  // organic idle motion: rigid structures barely breathe, foliage and air drift
  float flex = mix(aMotion.x, aMotion.y, e);
  vec3 w = p * 0.32 + vec3(tt * 0.13, tt * 0.05, seed * 5.0 + tt * 0.07);
  vec3 idle = vec3(snoise(w), snoise(w + 11.0) * 0.6, snoise(w + 23.0));
  float height = clamp(p.y * 0.2, 0.0, 1.3);
  float still = 1.0 - 0.7 * uOrder;
  p += idle * (0.012 + flex * uWind * (0.05 + 0.1 * height)) * uMotion * still;
  p.x += flex * uWind * 0.06 * height * sin(tt * 0.9 + p.z * 0.4 + seed) * uMotion * still;

  // fragmentation (Chapter 03): groups of particles snap apart into shards and
  // shiver — a metaphor for a strained mind, never a measurement
  float fr = uFragment * settled * uMotion;
  if (fr > 0.001) {
    // cells are spatial, so neighbouring particles move together as one shard
    vec3 cid = floor(p * 0.75 + 0.5);
    float cell = mod(cid.x * 7.0 + cid.y * 13.0 + cid.z * 29.0, 97.0);
    float ft = tt * 1.6 + hash11(cell) * 9.0;
    float k0 = floor(ft);
    float sn = smoothstep(0.0, 0.22, fract(ft));
    vec3 s0 = vec3(hash11(cell + k0 * 3.1), hash11(cell * 1.7 + k0), hash11(cell * 2.3 + k0 * 5.7)) - 0.5;
    vec3 s1 = vec3(hash11(cell + (k0 + 1.0) * 3.1), hash11(cell * 1.7 + k0 + 1.0), hash11(cell * 2.3 + (k0 + 1.0) * 5.7)) - 0.5;
    p += mix(s0, s1, sn) * fr * (0.7 + 0.5 * flex);
    vec3 jq = p * 1.9 + vec3(0.0, 0.0, tt * 1.3);
    p += vec3(snoise(jq), snoise(jq + 7.0), snoise(jq + 13.0)) * fr * 0.1;
  }

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float depth = -mv.z;
  float size = mix(aGlyph.z, aGlyph.w, e);
  // softened perspective attenuation: distant glyphs stay legible, near ones don't balloon
  gl_PointSize = uSize * size * uPixelRatio * (uViewportH / 900.0) * pow(10.0 / max(depth, 0.5), 0.72);
  gl_PointSize *= 1.0 + 0.28 * hi + 0.55 * min(sig, 1.0);

  vGlyph = flight > 0.62 ? 0.0 : (sig > 0.5 ? 3.0 : (e < 0.5 ? aGlyph.x : aGlyph.y));
  vAlpha = (1.0 - smoothstep(uFade.x, uFade.y, depth)) * smoothstep(1.5, 4.0, depth);
  vAlpha *= 1.0 - 0.22 * flight;
  // the rest of the body steps back while a region is explored
  vAlpha *= 1.0 - dim * 0.68 * (1.0 - hi);
  vAlpha *= 1.0 + 0.9 * min(sig, 1.0);
  // brain network: links fade in and out slowly (illustration, not measured activity)
  float isNet = hasPath * step(5.5, region) * step(region, 9.5);
  vAlpha *= 1.0 - isNet * 0.55 * (0.5 + 0.5 * snoise(vec3(pid * 0.37, tt * 0.12, 3.0)));
  vEmph = hi;

  // typography first: particles behind the active text block recede
  vec2 ndc = gl_Position.xy / gl_Position.w;
  vAlpha *= 1.0 - uVeilStrength * rectMask(uVeil, ndc);
  vAlpha *= 1.0 - uCalmStrength * rectMask(uCalm, ndc);
  // calm band behind the bottom HUD (waveform readout + environment panel)
  vAlpha *= 1.0 - 0.6 * (1.0 - smoothstep(-0.98, -0.42, ndc.y));
  vDepth = clamp((depth - 5.0) / 18.0, 0.0, 1.0);
}
`;

export const GLYPH_FRAGMENT = /* glsl */ `
uniform sampler2D uAtlas;
uniform vec2 uAtlasGrid;
uniform vec3 uColor;
uniform vec3 uColorDeep;
uniform float uOpacity;

varying float vGlyph;
varying float vAlpha;
varying float vDepth;
varying float vEmph;

void main() {
  float g = floor(vGlyph + 0.5);
  float col = mod(g, uAtlasGrid.x);
  float row = floor(g / uAtlasGrid.x);
  vec2 pc = gl_PointCoord;
  vec2 uv = vec2((col + pc.x) / uAtlasGrid.x, 1.0 - (row + pc.y) / uAtlasGrid.y);
  float a = texture2D(uAtlas, uv).a;
  if (a < 0.06) discard;
  // near particles are a touch deeper in tone: depth without shading
  vec3 c = mix(uColorDeep, uColor, vDepth);
  // emphasised regions take the full dark tone, a shade deeper (same hue)
  c = mix(c, uColorDeep * 0.86, vEmph * 0.7);
  gl_FragColor = vec4(c, a * vAlpha * uOpacity);
}
`;
