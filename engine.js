// ============================================================================
// PRO-EDITOR 120FPS 3D CURVED OLED MONITOR VISUAL STUDIO CODE ENGINE (v7)
// - ZERO Gradients (100% solid flat OLED VS Code colors, dominant #000000 black)
// - Native ILHMXCV Branding across VS Code (Workspace Folder, File, Tab, Breadcrumbs,
//   Titlebar, Integrated Terminal, Status Bar, GitLens Inline Blame, OLED Bezel Chin)
// - Delicate Cinema Black Pro-Mist 1/4 Thin Optical Diffusion ("blur tipis-tipis") +
//   Vintage f/1.4 Peripheral Field-Curvature Softening + Smooth Rack-Focus Pulls
// - Refined Sleek Caret with Toned-Down Balanced Glow & Whisper-Thin Anamorphic Streak
// - Real 1800R Curved OLED Monitor Mesh + True 3D World-Space RGB Subpixel Matrix
// - Rich Living VS Code & Pro-Editor VFX: Live `you` Symbol-Occurrence Highlighting,
//   Keystroke Phosphor Flash-In, Active Gutter Pulse, 9-Tap Shutter + Beat Zoom Blur,
//   Damped Micro-Impact Camera Punch, Organic Steadicam Gate-Weave, Error Micro-Glitch,
//   Kodak Vision3 Film Halation, Zeiss Optics & 35mm Grain on Lit Pixels Only
// ============================================================================

import { META, PALETTE, LINES, CAMERA_SHOTS } from './choreography.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => {
  const u = clamp((x - a) / (b - a || 1e-6));
  return u * u * (3 - 2 * u);
};

function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb01(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function catmullRom(p0, p1, p2, p3, u) {
  const u2 = u * u, u3 = u2 * u;
  return 0.5 * (
    (2 * p1) +
    (-p0 + p2) * u +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * u3
  );
}

function sampleDirectorShot(t) {
  const n = CAMERA_SHOTS.length;
  if (t <= CAMERA_SHOTS[0].t) return { ...CAMERA_SHOTS[0] };
  if (t >= CAMERA_SHOTS[n - 1].t) return { ...CAMERA_SHOTS[n - 1] };
  let i = 0;
  while (i < n - 2 && t > CAMERA_SHOTS[i + 1].t) i++;
  const s0 = CAMERA_SHOTS[Math.max(0, i - 1)];
  const s1 = CAMERA_SHOTS[i];
  const s2 = CAMERA_SHOTS[i + 1];
  const s3 = CAMERA_SHOTS[Math.min(n - 1, i + 2)];
  const u = clamp((t - s1.t) / (s2.t - s1.t || 1e-5));
  const ue = u * u * (3 - 2 * u);
  return {
    dist: catmullRom(s0.dist, s1.dist, s2.dist, s3.dist, u),
    yaw: catmullRom(s0.yaw, s1.yaw, s2.yaw, s3.yaw, u),
    pitch: catmullRom(s0.pitch, s1.pitch, s2.pitch, s3.pitch, u),
    roll: catmullRom(s0.roll, s1.roll, s2.roll, s3.roll, u),
    fov: catmullRom(s0.fov, s1.fov, s2.fov, s3.fov, u),
    trackX: lerp(s1.trackX, s2.trackX, ue),
    panBiasX: lerp(s1.panBiasX, s2.panBiasX, ue),
    panBiasY: lerp(s1.panBiasY, s2.panBiasY, ue),
  };
}

// ── 4x4 Column-Major Matrix Math ──
function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function mat4Perspective(fovDeg, aspect, near, far, yShift = 0.06) {
  const f = 1.0 / Math.tan((fovDeg * Math.PI) / 360.0);
  const nf = 1.0 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[9] = yShift;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4LookAtRoll(eye, target, rollRad) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  const ux0 = Math.sin(rollRad), uy0 = Math.cos(rollRad), uz0 = 0;
  let xx = uy0 * zz - uz0 * zy;
  let xy = uz0 * zx - ux0 * zz;
  let xz = ux0 * zy - uy0 * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const out = new Float32Array(16);
  out[0] = xx; out[4] = xy; out[8]  = xz; out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[1] = yx; out[5] = yy; out[9]  = yz; out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[2] = zx; out[6] = zy; out[10] = zz; out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[3] = 0;  out[7] = 0;  out[11] = 0;  out[15] = 1;
  return out;
}

function mat4ModelTS(tx, ty, tz, sx, sy) {
  const out = new Float32Array(16);
  out[0] = sx; out[5] = sy; out[10] = 1; out[15] = 1;
  out[12] = tx; out[13] = ty; out[14] = tz;
  return out;
}

function projectToNDC(vp, x, y, z) {
  const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
  const cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
  const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15] || 1;
  return [cx / cw, cy / cw];
}

// Physical 1800R curved OLED monitor surface curvature helper (shared between CPU camera focus & GPU vertex shader!)
const MONITOR_CURVE_K = 0.00028;
const curveZ = (wx) => wx * wx * MONITOR_CURVE_K;

// ── World & Canvas Constants ──
const CHAR_ADV_3D = 9.0;
const LINE_STEP_3D = 25.0;
const CENTER_COL = 12.0;

const LINE_CANVAS_W = 4096;
const LINE_CANVAS_H = 288;
const FONT_PX = 108;
const CODE_START_PX = 280;
const BASELINE_Y = 178;

// Full Authentic VS Code IDE Shell World Bounds (`Z = -3.0` + physical matte monitor bezel around it!)
const IDE_LEFT = -292.0;
const IDE_RIGHT = 280.0;
const IDE_TOP = 108.0;
const IDE_BOTTOM = -660.0;
const IDE_W = IDE_RIGHT - IDE_LEFT;   // 572 world units
const IDE_H = IDE_TOP - IDE_BOTTOM;   // 768 world units
const IDE_CX = (IDE_LEFT + IDE_RIGHT) * 0.5;
const IDE_CY = (IDE_TOP + IDE_BOTTOM) * 0.5;

// Emotional musical beats -> pro-editor RGB impact punch!
const IMPACT_TIMES = [
  { t: 3.38,  s: 0.72 },
  { t: 6.90,  s: 1.00 },
  { t: 10.80, s: 0.85 },
  { t: 15.05, s: 0.92 },
  { t: 19.75, s: 1.05 },
  { t: 24.73, s: 0.85 },
  { t: 31.64, s: 1.25 },
  { t: 36.18, s: 0.90 },
];

// Coding-error motivated micro-glitch windows (when red squiggle / error hits!)
const ERROR_GLITCH_WINDOWS = [
  { t0: 6.94,  t1: 7.18,  strength: 0.95 }, // `! memory still retained`
  { t0: 15.04, t1: 15.30, strength: 1.00 }, // `! ReferenceError: unforgettable`
  { t0: 31.60, t1: 31.76, strength: 0.65 }, // live `null` -> `"you"` replace snap!
];

// Cinema camera rack-focus pull windows (buttery optical focus-breathing across phrases + intro lock-in + outro drift!)
const RACK_FOCUS_WINDOWS = [
  { t0: 0.00,  t1: 0.52,  shift:  58.0, mode: 'intro' },
  { t0: 4.75,  t1: 5.45,  shift:  54.0 },
  { t0: 9.15,  t1: 10.65, shift:  72.0 },
  { t0: 15.48, t1: 16.25, shift:  58.0 },
  { t0: 20.28, t1: 21.15, shift:  64.0 },
  { t0: 25.55, t1: 26.20, shift:  52.0 },
  { t0: 30.00, t1: 30.68, shift:  60.0 },
  { t0: 34.75, t1: 35.40, shift:  52.0 },
  { t0: 38.45, t1: 40.00, shift:  72.0, mode: 'outro' },
];

// ============================================================================
// SHADERS (STRICT PURE-BLACK LINEAR PIPELINE + WORLD-SPACE RGB SUBPIXEL MATRIX)
// ============================================================================

// Subdivided 1800R Curved OLED Monitor Vertex Shader!
const QUAD_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUV;
uniform mat4 uProj;
uniform mat4 uView;
uniform mat4 uModel;
uniform float uCurveK;
out vec2 vUV;
out vec2 vMonitorXY;
out float vViewZ;
void main() {
  vec4 world = uModel * vec4(aPos, 0.0, 1.0);
  // Real 1800R cylindrical OLED monitor curvature!
  world.z += world.x * world.x * uCurveK;
  vec4 view = uView * world;
  vViewZ = -view.z;
  vUV = aUV;
  vMonitorXY = world.xy;
  gl_Position = uProj * view;
}
`;

// World-Space Physical RGB Subpixel OLED/LCD Monitor Texture Fragment Shader!
// Locked to 3D monitor world coordinates with analytic fwidth() anti-aliasing -> ZERO moire!
const QUAD_FS = `#version 300 es
precision highp float;
in vec2 vUV;
in vec2 vMonitorXY;
in float vViewZ;
uniform sampler2D uTex;
uniform vec4 uTint;
uniform float uFocusDist;
uniform float uDofRange;
uniform float uBaseBlur;
uniform float uEmissive;
uniform float uIsReflection;
uniform float uIsShadow;
uniform float uSubpixelMix; // 1.0 on illuminated monitor screen surfaces, 0.0 on shadows
uniform float uTime;
layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outCoc;

// Authentic physical OLED/LCD RGB subpixel triad lattice (R | G | B vertical phosphor stripes + dark pixel grid!)
vec3 evalMonitorSubpixels(vec2 monitorXY) {
  // Physical monitor pixel pitch = 0.92 world units (~16 physical pixels tall per glyph!)
  vec2 cell = monitorXY / vec2(0.92, 0.92);
  vec2 fw = fwidth(cell);
  float freq = max(fw.x, fw.y);

  // Smooth analytic Nyquist fade-out as camera pulls far back -> 100% ZERO moire shimmer at 120fps!
  float detailVis = (1.0 - smoothstep(0.18, 0.52, freq)) * uSubpixelMix;
  if (detailVis <= 0.005) return vec3(1.0);

  vec2 f = fract(cell);

  // Vertical R | G | B subpixel phosphor bars inside each physical monitor pixel
  float rBar = smoothstep(0.03, 0.10, f.x) * (1.0 - smoothstep(0.28, 0.34, f.x));
  float gBar = smoothstep(0.35, 0.42, f.x) * (1.0 - smoothstep(0.60, 0.66, f.x));
  float bBar = smoothstep(0.67, 0.74, f.x) * (1.0 - smoothstep(0.92, 0.97, f.x));

  // Crisp horizontal dark inter-pixel black matrix gap between rows
  float rowMask = smoothstep(0.04, 0.14, f.y) * (1.0 - smoothstep(0.86, 0.96, f.y));

  // Energy-conserving phosphor triad mask (boosted slightly so average luminance stays identical!)
  vec3 triad = vec3(rBar, gBar, bBar) * rowMask * 1.48 + vec3(0.22) * rowMask;

  // Ultra-subtle real anti-glare matte display micro-crystal sparkle (pure monochromatic micro-texture)
  vec2 matteCell = floor(monitorXY * 3.8);
  float matteHash = fract(sin(dot(matteCell, vec2(127.1, 311.7))) * 43758.5453);
  float matteMicro = 0.965 + 0.070 * matteHash;

  // Whisper-subtle real camera-vs-monitor rolling refresh scan wave (3% modulation ONLY on lit pixels!)
  float refreshBand = 0.97 + 0.03 * sin(monitorXY.y * 0.045 - uTime * 11.5);

  return mix(vec3(1.0), triad * matteMicro * refreshBand, detailVis * 0.72);
}

void main() {
  vec4 texel = texture(uTex, vUV);
  if (texel.a < 0.002) discard;

  if (uIsShadow > 0.5) {
    float sa = texel.a * uTint.a;
    outColor = vec4(0.0, 0.0, 0.0, sa);
    outCoc = vec4(0.55 * sa, 0.0, 0.0, sa);
    return;
  }

  vec3 srgb = clamp(texel.rgb / max(texel.a, 0.0001), 0.0, 1.0);
  vec3 lin = pow(srgb, vec3(2.2));

  float a = texel.a * uTint.a;
  if (uIsReflection > 0.5) {
    float fade = smoothstep(0.32, 0.84, vUV.y);
    a *= fade;
  }

  // Apply physical 3D world-space RGB subpixel monitor texture!
  vec3 subpixel = evalMonitorSubpixels(vMonitorXY);
  vec3 rgb = lin * subpixel * uTint.rgb * a * (1.0 + uEmissive);

  float distCoc = clamp(abs(vViewZ - uFocusDist) / max(1.0, uDofRange), 0.0, 1.0);
  float coc = clamp(max(distCoc, uBaseBlur), 0.0, 1.0);
  if (uIsReflection > 0.5) coc = clamp(coc + 0.34, 0.0, 1.0);

  outColor = vec4(rgb, a);
  outCoc = vec4(coc * a, 0.0, 0.0, a);
}
`;

// Crisp Motivated Keystroke Micro-Sparks (emitted ONLY from live hero keystrokes!)
const SPARK_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec4 aColor;
layout(location = 2) in float aSize;
uniform mat4 uProj;
uniform mat4 uView;
uniform float uFocusDist;
uniform float uDofRange;
uniform float uCurveK;
out vec4 vColor;
out float vCoc;
void main() {
  vec3 p = aPos;
  p.z += p.x * p.x * uCurveK;
  vec4 view = uView * vec4(p, 1.0);
  float vz = max(12.0, -view.z);
  float coc = clamp(abs(vz - uFocusDist) / max(1.0, uDofRange), 0.0, 1.0);
  vCoc = coc;
  float rScale = 1.0 + coc * 2.2;
  float energyAttn = 1.0 / (1.0 + coc * 2.0);
  vColor = vec4(aColor.rgb * energyAttn, aColor.a * energyAttn);
  gl_Position = uProj * view;
  gl_PointSize = clamp((aSize * 560.0 / vz) * rScale, 1.4, 22.0);
}
`;

const SPARK_FS = `#version 300 es
precision highp float;
in vec4 vColor;
in float vCoc;
layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outCoc;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float mask = 1.0 - smoothstep(0.42, 1.0, sqrt(r2));
  float a = vColor.a * mask;
  outColor = vec4(vColor.rgb * mask, a);
  outCoc = vec4(0.0, 0.0, 0.0, 0.0);
}
`;

const FULLSCREEN_VS = `#version 300 es
precision highp float;
out vec2 vUV;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUV = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`;

// 24-Tap Golden-Angle f/1.4 Macro Optical Bokeh Depth-of-Field + Vintage Lens Edge Softening ("blur tipis-tipis")
const DOF_FS = `#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D uScene;
uniform sampler2D uCocTex;
uniform vec2 uTexel;
out vec4 outColor;
void main() {
  vec4 center = texture(uScene, vUV);
  vec2 cocSample = texture(uCocTex, vUV).ra;
  float centerCoc = cocSample.y > 0.01 ? clamp(cocSample.x / cocSample.y, 0.0, 1.0) : 0.0;

  // Vintage f/1.4 cinema prime field-curvature: tack-sharp hero center, silky thin peripheral lens blur at edges!
  float edgeDist = length(vUV - 0.5);
  float edgeSoftCoc = smoothstep(0.20, 0.68, edgeDist) * 0.27;
  float effCoc = clamp(max(centerCoc, edgeSoftCoc), 0.0, 1.0);

  float radius = effCoc * 12.8;
  if (radius < 0.35) {
    outColor = center;
    return;
  }

  vec3 acc = center.rgb * 1.15;
  float wSum = 1.15;
  const float GOLDEN = 2.39996323;
  for (int i = 1; i <= 32; i++) {
    float fi = float(i);
    float r = sqrt(fi / 32.0) * radius;
    float theta = fi * GOLDEN;
    vec2 offset = vec2(cos(theta), sin(theta)) * r * uTexel;
    vec3 sCol = texture(uScene, vUV + offset).rgb;
    vec2 sc = texture(uCocTex, vUV + offset).ra;
    float sCoc = sc.y > 0.01 ? clamp(sc.x / sc.y, 0.0, 1.0) : effCoc;
    float lum = max(sCol.r, max(sCol.g, sCol.b));
    float w = mix(0.24, 1.0, clamp(max(sCoc, effCoc * 0.78), 0.0, 1.0)) * (1.0 + clamp(lum - 0.5, 0.0, 1.5) * 0.40);
    acc += sCol * w;
    wSum += w;
  }
  outColor = vec4(acc / wSum, 1.0);
}
`;

const BLOOM_EXTRACT_FS = `#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D uTex;
uniform float uThreshLow;
uniform float uThreshHigh;
out vec4 outColor;
void main() {
  vec3 c = texture(uTex, vUV).rgb;
  float lum = max(c.r, max(c.g, c.b));
  float knee = smoothstep(uThreshLow, uThreshHigh, lum);
  outColor = vec4(c * knee, 1.0);
}
`;

const BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D uTex;
uniform vec2 uDir;
out vec4 outColor;
void main() {
  vec3 sum = texture(uTex, vUV).rgb * 0.227027;
  sum += texture(uTex, vUV + uDir * 1.384615).rgb * 0.316216;
  sum += texture(uTex, vUV - uDir * 1.384615).rgb * 0.316216;
  sum += texture(uTex, vUV + uDir * 3.230769).rgb * 0.070270;
  sum += texture(uTex, vUV - uDir * 3.230769).rgb * 0.070270;
  outColor = vec4(sum, 1.0);
}
`;

// Final Pure-Black Zero-Gradient Pro-Editor Cinema Compositor (v7):
// - Zeiss Macro Lens Micro-Curvature + Lateral Edge CA + Beat-Synced Impact RGB Split
// - Coding-Error Motivated Dual-Scale Micro-Glitch Slices + RGB Scan Jitter
// - 9-Tap Directional 200-deg Shutter Motion Blur + Radial Beat-Impact Zoom Micro-Blur
// - Tiffen Black Pro-Mist 1/4 Delicate Thin Optical Diffusion ("blur tipis-tipis")
// - Balanced 3-Octave Optical Halation + Toned-Down Sleek Anamorphic Caret Streak
// - Whisper-Subtle Inverted Cinema-Lens Coating Ghost + Kodak Vision3 Red Film Halation
// - Natural Cosine-Fourth Optical Prime Falloff (pure #000000 stays #000000!) + 35mm Grain
const COMPOSITE_FS = `#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D uDof;
uniform sampler2D uMist;
uniform sampler2D uGlowTight;
uniform sampler2D uGlowMid;
uniform sampler2D uGlowWide;
uniform sampler2D uAnamorphic;
uniform vec2 uMotionVec;
uniform float uTime;
uniform float uKick;
uniform float uImpactPulse;
uniform float uErrorGlitch;
uniform float uMasterFade;
out vec4 outColor;

vec3 softFilmicPreserveHue(vec3 x) {
  float m = max(x.r, max(x.g, x.b));
  if (m <= 0.0001) return vec3(0.0);
  float mapped = (m * (1.0 + m * 0.30)) / (1.0 + m * 0.90);
  vec3 scaled = x * (mapped / m);
  float desat = smoothstep(1.38, 3.6, m) * 0.38;
  return mix(scaled, vec3(mapped), desat);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

void main() {
  // Subtle Zeiss macro cinema lens optical micro-curvature
  vec2 centered = vUV - 0.5;
  float r2 = dot(centered, centered);
  vec2 uv = 0.5 + centered * (1.0 + r2 * 0.038);

  // Motivated Coding-Error Dual-Scale Micro-Glitch Slices + RGB Scan Jitter
  float glitchShift = 0.0;
  float glitchY = 0.0;
  if (uErrorGlitch > 0.01) {
    float bandCoarse = floor(uv.y * 36.0);
    float bandFine   = floor(uv.y * 120.0);
    float tick = floor(uTime * 60.0);
    float hC = hash11(bandCoarse * 17.3 + tick * 5.7);
    float hF = hash11(bandFine * 23.7 + tick * 9.1);
    if (hC > 0.83) {
      glitchShift += (hash11(bandCoarse * 31.1 + tick * 11.3) - 0.5) * 0.024 * uErrorGlitch;
    }
    if (hF > 0.91) {
      glitchShift += (hash11(bandFine * 43.9 + tick * 7.3) - 0.5) * 0.014 * uErrorGlitch;
      glitchY = (hash11(bandFine * 19.1 + tick * 3.1) - 0.5) * 0.0022 * uErrorGlitch;
    }
    uv.x += glitchShift;
  }

  // Physically accurate radial lateral chromatic aberration + beat-synced pro-editor RGB impact split!
  float caAmt = 0.0038 + uImpactPulse * 0.0082 + uKick * 0.0016;
  vec2 caVec = centered * (r2 * caAmt * 2.3) + vec2(uImpactPulse * 0.0046 + abs(glitchShift) * 0.62, glitchY);

  // Combined 9-Tap Directional 200-deg Shutter Motion Blur + Radial Beat-Impact Optical Zoom Micro-Blur!
  vec2 blurVec = uMotionVec + centered * (uImpactPulse * 0.0115);
  float speed = length(blurVec);
  vec3 hdr;
  if (speed > 0.00055) {
    vec2 mv = blurVec * min(1.0, 0.038 / max(speed, 0.0001));
    vec3 acc = vec3(0.0);
    for (int i = -4; i <= 4; i++) {
      float f = float(i) / 4.0;
      vec2 suv = clamp(uv + mv * f, 0.001, 0.999);
      acc.r += texture(uDof, clamp(suv + caVec, 0.001, 0.999)).r;
      acc.g += texture(uDof, suv).g;
      acc.b += texture(uDof, clamp(suv - caVec, 0.001, 0.999)).b;
    }
    hdr = acc / 9.0;
  } else {
    hdr = vec3(
      texture(uDof, clamp(uv + caVec, 0.001, 0.999)).r,
      texture(uDof, clamp(uv, 0.001, 0.999)).g,
      texture(uDof, clamp(uv - caVec, 0.001, 0.999)).b
    );
  }

  // Tiffen Black Pro-Mist 1/4 Delicate Thin Optical Diffusion ("blur tipis-tipis")!
  // Keeps RGB subpixel cores razor-sharp while wrapping every lit character in silky filmic mist; #000000 stays #000000!
  vec3 mist = texture(uMist, uv).rgb;
  hdr = mix(hdr, mist, 0.16) + mist * 0.085;

  // Balanced 3-Octave Crisp Optical Halation strictly from bright syntax & caret
  vec3 gTight = texture(uGlowTight, uv).rgb;
  vec3 gMid   = texture(uGlowMid, uv).rgb;
  vec3 gWide  = texture(uGlowWide, uv).rgb;
  vec3 deepGlow = gTight * 0.21 + gMid * 0.17 + gWide * 0.12;

  // Kodak Vision3 Warm Optical Film Halation on peak crimson/amber/white highlights
  vec3 halation = vec3(1.0, 0.24, 0.07) * (gTight.r * 0.15 + gMid.r * 0.12) * 0.54;

  // Refined Toned-Down Silky Horizontal Anamorphic Caret Streak (balanced, non-blinding!)
  vec3 anamorphic = texture(uAnamorphic, uv).rgb * (0.19 + uImpactPulse * 0.14);

  // Whisper-Subtle Inverted Cinema-Lens Optical Coating Ghost (ultra-clean, never a bright blob!)
  vec2 ghostUV = 1.0 - uv;
  vec3 lensGhost = texture(uGlowWide, clamp(ghostUV, 0.01, 0.99)).rgb * vec3(0.55, 0.78, 1.0) * 0.028;

  hdr += deepGlow + halation + anamorphic + lensGhost;

  // Natural cosine-fourth cinema prime optical falloff (darkens only lit extreme corners; #000000 stays #000000!)
  float lensFalloff = mix(1.0, 0.85, smoothstep(0.18, 0.74, r2 * 2.15));
  hdr *= lensFalloff;

  vec3 ldr = softFilmicPreserveHue(hdr * 1.04);
  ldr = pow(clamp(ldr, 0.0, 1.0), vec3(1.0 / 2.2));
  ldr *= uMasterFade;

  // Fine organic 35mm cinema grain ONLY on illuminated pixels so pure OLED #000000 stays true #000000!
  float maxC = max(ldr.r, max(ldr.g, ldr.b));
  if (maxC > 0.006) {
    float n1 = hash12(gl_FragCoord.xy + fract(uTime * 24.0) * 173.0);
    float n2 = hash12(gl_FragCoord.yx + fract(uTime * 24.0) * 89.0 + 31.4);
    float grainAmp = mix(1.0 / 255.0, 0.014, smoothstep(0.02, 0.28, maxC));
    ldr += (n1 + n2 - 1.0) * grainAmp;
  }

  outColor = vec4(clamp(ldr, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error('Shader compile error: ' + gl.getShaderInfoLog(s));
  }
  return s;
}

function createProgram(gl, vsSrc, fsSrc) {
  const p = gl.createProgram();
  gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error('Program link error: ' + gl.getProgramInfoLog(p));
  }
  return p;
}

// Build subdivided 32x4 curved-ready quad mesh so every element follows the physical 1800R OLED curve smoothly!
function buildSubdividedQuad(segX = 32, segY = 4) {
  const verts = [];
  for (let iy = 0; iy < segY; iy++) {
    const v0 = iy / segY, v1 = (iy + 1) / segY;
    const y0 = 0.5 - v0, y1 = 0.5 - v1; // top = +0.5 (v=0), bottom = -0.5 (v=1)
    for (let ix = 0; ix < segX; ix++) {
      const u0 = ix / segX, u1 = (ix + 1) / segX;
      const x0 = u0 - 0.5, x1 = u1 - 0.5;
      verts.push(
        x0, y1, u0, v1,
        x1, y1, u1, v1,
        x0, y0, u0, v0,
        x1, y1, u1, v1,
        x1, y0, u1, v0,
        x0, y0, u0, v0
      );
    }
  }
  return new Float32Array(verts);
}

export async function createTypographyEngine(canvas) {
  const fontFace = new FontFace('CascadiaCodeLocal', 'url(./assets/CascadiaCode.ttf)', {
    weight: '500',
    style: 'normal',
  });
  await fontFace.load();
  document.fonts.add(fontFace);
  await document.fonts.ready;

  const envResp = await fetch('./assets/edit_envelopes.json');
  const envelopes = await envResp.json();

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  const fontNormal = `500 ${FONT_PX}px "CascadiaCodeLocal", "Cascadia Code", monospace`;
  const fontItalic = `italic 500 ${FONT_PX}px "CascadiaCodeLocal", "Cascadia Code", monospace`;
  mCtx.font = fontNormal;
  const charAdvPx = mCtx.measureText('M').width;
  const pxToWorld = CHAR_ADV_3D / charAdvPx;
  const quadWorldW = LINE_CANVAS_W * pxToWorld;
  const quadWorldH = LINE_CANVAS_H * pxToWorld;
  const quadCenterX = -CENTER_COL * CHAR_ADV_3D - CODE_START_PX * pxToWorld + quadWorldW * 0.5;

  // 2. Preprocess Continuous VS Code Lines & Motivated Keystroke Sparks
  const keystrokeSparks = [];
  const sparkRng = mulberry32(META.seed + 77);

  const parsedLines = LINES.map((line, lineIdx) => {
    const worldY = -lineIdx * LINE_STEP_3D;
    const indentCols = line.indent || 0;
    const chars = [];
    let col = indentCols;
    let lineStartT = Infinity;
    let lineEndT = -Infinity;

    for (const tk of line.tokens) {
      const str = tk.text;
      const len = Math.max(1, str.length);
      const dtTok = (tk.t1 - tk.t0) / len;
      lineStartT = Math.min(lineStartT, tk.t0);
      lineEndT = Math.max(lineEndT, tk.t1);
      for (let i = 0; i < str.length; i++) {
        const tAppear = tk.snapIn ? tk.t0 + i * 0.011 : tk.t0 + i * dtTok;
        const colorHex = PALETTE[tk.color] || PALETTE.white;
        chars.push({
          ch: str[i],
          col,
          colorHex,
          italic: !!tk.italic,
          tAppear,
          hero: tk.hero || 0,
          snapIn: !!tk.snapIn,
        });

        if (str[i] !== ' ' && (tk.hero || 0) >= 0.75) {
          const rgb = hexToRgb01(colorHex);
          const count = (tk.hero || 0) >= 1.1 ? 2 : 1;
          for (let s = 0; s < count; s++) {
            const ang = -Math.PI * 0.25 + (sparkRng() - 0.5) * Math.PI * 1.25;
            const spd = 14 + sparkRng() * 28;
            keystrokeSparks.push({
              t0: tAppear,
              x0: (col - CENTER_COL) * CHAR_ADV_3D + 3,
              y0: worldY,
              z0: 9.0,
              vx: Math.cos(ang) * spd,
              vy: Math.abs(Math.sin(ang)) * spd * 0.8 + 6,
              vz: 8 + sparkRng() * 26,
              life: 0.60 + sparkRng() * 0.55,
              size: 1.3 + sparkRng() * 1.4,
              rgb,
            });
          }
        }
        col++;
      }
    }

    const offCanvas = document.createElement('canvas');
    offCanvas.width = LINE_CANVAS_W;
    offCanvas.height = LINE_CANVAS_H;
    const ctx = offCanvas.getContext('2d');

    // Locate authentic VS Code word-occurrence spans for `you` (highlights matching `you` tokens on climax!)
    const fullStr = line.tokens.map((tk) => tk.text).join('');
    const youSpans = [];
    const lowerStr = fullStr.toLowerCase();
    let searchPos = 0;
    while (true) {
      const idx = lowerStr.indexOf('you', searchPos);
      if (idx === -1) break;
      const before = idx > 0 ? lowerStr[idx - 1] : ' ';
      const after = idx + 3 < lowerStr.length ? lowerStr[idx + 3] : ' ';
      // Match standalone `you` or `"you"` or `"about you"` (not inside `doYou` or `aboutYou`)
      if (!/[a-z]/.test(before) && !/[a-z]/.test(after)) {
        youSpans.push({ col0: indentCols + idx, col1: indentCols + idx + 3 });
      }
      searchPos = idx + 3;
    }

    return {
      ...line,
      lineIdx,
      worldY,
      indentCols,
      totalCols: col,
      chars,
      youSpans,
      lineStartT: line.blank ? Infinity : lineStartT,
      lineEndT: line.blank ? -Infinity : lineEndT,
      offCanvas,
      ctx,
      tex: null,
      settledCached: false,
      lastWasActive: false,
      lastYouHighlight: false,
    };
  });

  // 3. Pre-bake 4,860 frames of 120Hz Cascaded C3 Steadicam Camera, Caret & Per-Line Z-Elevation
  const N = META.totalFrames + 60;
  const dt = 1 / META.fps;

  const simEye = new Float32Array(N * 3);
  const simTarget = new Float32Array(N * 3);
  const simRoll = new Float32Array(N);
  const simFov = new Float32Array(N);
  const simFocus = new Float32Array(N);
  const simActiveLine = new Int16Array(N);
  const simActiveCol = new Int16Array(N);
  const simCurPos = new Float32Array(N * 2);
  const simCurColor = new Float32Array(N * 3);
  const simMotionVec = new Float32Array(N * 2);
  const simLineZ = new Float32Array(N * parsedLines.length);
  const lineZCur = new Float32Array(parsedLines.length);
  const lineZVel = new Float32Array(parsedLines.length);

  let tX = -60, tY = 20, tZ = 0, vtX = 0, vtY = 0, vtZ = 0;
  let eX = -320, eY = -50, eZ = 620, veX = 0, veY = 0, veZ = 0;
  let eX2 = eX, eY2 = eY, eZ2 = eZ, veX2 = 0, veY2 = 0, veZ2 = 0;
  let tX2 = tX, tY2 = tY, tZ2 = tZ, vtX2 = 0, vtY2 = 0, vtZ2 = 0;
  let sRoll = -0.14, vRoll = 0;

  let curX = -CENTER_COL * CHAR_ADV_3D, curY = 0, vCurX = 0, vCurY = 0;
  let curR = 0.38, curG = 0.69, curB = 0.94;
  let prevProjX = 0, prevProjY = 0;

  for (let f = 0; f < N; f++) {
    const t = f * dt;
    const envIdx = Math.min(envelopes.kick_120hz.length - 1, f);
    const kick = envelopes.kick_120hz[envIdx] || 0;
    const vocal = envelopes.vocal_120hz[envIdx] || 0;

    let activeLine = parsedLines[0];
    for (let i = 0; i < parsedLines.length; i++) {
      if (!parsedLines[i].blank && t >= parsedLines[i].lineStartT - 0.14) {
        activeLine = parsedLines[i];
      }
    }

    for (let i = 0; i < parsedLines.length; i++) {
      const targetZ = i === activeLine.lineIdx ? 7.5 : 0.0;
      const wZ = 9.0, zZ = 0.85;
      lineZVel[i] += (wZ * wZ * (targetZ - lineZCur[i]) - 2 * zZ * wZ * lineZVel[i]) * dt;
      lineZCur[i] += lineZVel[i] * dt;
      simLineZ[f * parsedLines.length + i] = lineZCur[i];
    }

    let typedCols = activeLine.indentCols;
    if (activeLine.liveReplace && t >= activeLine.liveReplace.tOldStart && t < activeLine.liveReplace.tReplaceAt) {
      const lr = activeLine.liveReplace;
      const pOld = clamp((t - lr.tOldStart) / (lr.tOldEnd - lr.tOldStart));
      typedCols = activeLine.indentCols + lr.colStart + Math.floor(pOld * lr.oldText.length);
    } else {
      for (let i = 0; i < activeLine.chars.length; i++) {
        if (t >= activeLine.chars[i].tAppear) {
          typedCols = activeLine.chars[i].col + 1;
        }
      }
    }

    simActiveLine[f] = activeLine.lineIdx;
    simActiveCol[f] = typedCols;

    const desCurX = (typedCols - CENTER_COL) * CHAR_ADV_3D;
    const desCurY = activeLine.worldY;
    if (f === 0) {
      curX = desCurX; curY = desCurY;
    } else {
      const wC = 42.0, zC = 0.80;
      vCurX += (wC * wC * (desCurX - curX) - 2 * zC * wC * vCurX) * dt;
      vCurY += (wC * wC * (desCurY - curY) - 2 * zC * wC * vCurY) * dt;
      curX += vCurX * dt;
      curY += vCurY * dt;
    }
    simCurPos[f * 2 + 0] = curX;
    simCurPos[f * 2 + 1] = curY;

    const targetHex = activeLine.cursorColor || '#61afef';
    const [cr, cg, cb] = hexToRgb01(targetHex);
    curR = lerp(curR, cr, 0.08);
    curG = lerp(curG, cg, 0.08);
    curB = lerp(curB, cb, 0.08);
    simCurColor[f * 3 + 0] = curR;
    simCurColor[f * 3 + 1] = curG;
    simCurColor[f * 3 + 2] = curB;

    const shot = sampleDirectorShot(t);

    let lookY = activeLine.worldY;
    if (t > 8.95 && t < 10.75) {
      const flyU = smoothstep(8.95, 10.65, t);
      lookY = lerp(parsedLines[3].worldY, parsedLines[5].worldY, flyU);
    }

    const lineCenterX = ((activeLine.indentCols + activeLine.totalCols * 0.48) - CENTER_COL) * CHAR_ADV_3D;
    const goalTX = lerp(lineCenterX, desCurX - 8.0, shot.trackX) + shot.panBiasX;
    const goalTY = lookY + shot.panBiasY;
    const goalTZ = lineZCur[activeLine.lineIdx] + curveZ(goalTX);

    // Beat-synced pro-editor micro zoom impulse & damped tactile recoil on peak emotional hits!
    let impactZoom = 0;
    let punchY = 0;
    let punchRoll = 0;
    for (const ic of IMPACT_TIMES) {
      const age = t - ic.t;
      if (age >= 0 && age < 0.65) {
        impactZoom = Math.max(impactZoom, Math.exp(-age / 0.14) * ic.s * 0.048);
      }
      if (age >= 0 && age < 0.34 && ic.s >= 0.90) {
        const env = Math.exp(-age / 0.068) * (ic.s - 0.50);
        punchY += Math.sin(age * 48.0) * env * 2.1;
        punchRoll += Math.cos(age * 42.0) * env * 0.010;
      }
    }

    // Subtle organic cinema Steadicam micro-breathing (never sterile frozen CG!)
    const weaveX = Math.sin(t * 1.17) * 0.55 + Math.cos(t * 2.31) * 0.22;
    const weaveY = Math.cos(t * 1.53) * 0.44 + Math.sin(t * 2.89) * 0.18 + punchY;

    const driftYaw = Math.sin(t * 0.62) * 0.048 + Math.cos(t * 0.29) * 0.026;
    const driftPitch = Math.cos(t * 0.51) * 0.034 + Math.sin(t * 0.24) * 0.020;
    const effDist = shot.dist * (1.0 - kick * 0.028 - vocal * 0.012 - impactZoom);

    const yaw = shot.yaw + driftYaw;
    const pitch = shot.pitch + driftPitch;
    const goalEX = goalTX + weaveX + Math.sin(yaw) * Math.cos(pitch) * effDist;
    const goalEY = goalTY + weaveY + Math.sin(pitch) * effDist;
    const goalEZ = goalTZ + Math.cos(yaw) * Math.cos(pitch) * effDist;

    if (f === 0) {
      tX = tX2 = goalTX; tY = tY2 = goalTY; tZ = tZ2 = goalTZ;
      eX = eX2 = goalEX; eY = eY2 = goalEY; eZ = eZ2 = goalEZ;
      sRoll = shot.roll;
    } else {
      const wT = 7.4, zT = 0.90;
      vtX += (wT * wT * (goalTX + weaveX - tX) - 2 * zT * wT * vtX) * dt;
      vtY += (wT * wT * (goalTY + weaveY - tY) - 2 * zT * wT * vtY) * dt;
      vtZ += (wT * wT * (goalTZ - tZ) - 2 * zT * wT * vtZ) * dt;
      tX += vtX * dt; tY += vtY * dt; tZ += vtZ * dt;

      const wE = 6.0, zE = 0.88;
      veX += (wE * wE * (goalEX - eX) - 2 * zE * wE * veX) * dt;
      veY += (wE * wE * (goalEY - eY) - 2 * zE * wE * veY) * dt;
      veZ += (wE * wE * (goalEZ - eZ) - 2 * zE * wE * veZ) * dt;
      eX += veX * dt; eY += veY * dt; eZ += veZ * dt;

      const wS = 11.5;
      vtX2 += (wS * wS * (tX - tX2) - 2 * wS * vtX2) * dt;
      vtY2 += (wS * wS * (tY - tY2) - 2 * wS * vtY2) * dt;
      vtZ2 += (wS * wS * (tZ - tZ2) - 2 * wS * vtZ2) * dt;
      tX2 += vtX2 * dt; tY2 += vtY2 * dt; tZ2 += vtZ2 * dt;

      veX2 += (wS * wS * (eX - eX2) - 2 * wS * veX2) * dt;
      veY2 += (wS * wS * (eY - eY2) - 2 * wS * veY2) * dt;
      veZ2 += (wS * wS * (eZ - eZ2) - 2 * wS * veZ2) * dt;
      eX2 += veX2 * dt; eY2 += veY2 * dt; eZ2 += veZ2 * dt;

      const bankRoll = clamp(-vtX2 * 0.00056, -0.13, 0.13);
      const goalRoll = shot.roll + bankRoll + punchRoll + Math.sin(t * 0.55) * 0.016;
      const wR = 5.6, zR = 0.90;
      vRoll += (wR * wR * (goalRoll - sRoll) - 2 * zR * wR * vRoll) * dt;
      sRoll += vRoll * dt;
    }

    // Cinema rack-focus pull offset across phrase transitions + smooth intro focus-lock + nostalgic outro drift!
    let rackShift = 0;
    for (const rf of RACK_FOCUS_WINDOWS) {
      if (t >= rf.t0 && t <= rf.t1) {
        const u = clamp((t - rf.t0) / (rf.t1 - rf.t0));
        if (rf.mode === 'intro') {
          rackShift += Math.cos(u * Math.PI * 0.5) * rf.shift;
        } else if (rf.mode === 'outro') {
          rackShift += Math.sin(u * Math.PI * 0.5) * rf.shift;
        } else {
          rackShift += Math.sin(u * Math.PI) * rf.shift;
        }
      }
    }

    simTarget[f * 3 + 0] = tX2;
    simTarget[f * 3 + 1] = tY2;
    simTarget[f * 3 + 2] = tZ2;
    simEye[f * 3 + 0] = eX2;
    simEye[f * 3 + 1] = eY2;
    simEye[f * 3 + 2] = eZ2;
    simRoll[f] = sRoll;
    simFov[f] = shot.fov;
    const curCurvedZ = lineZCur[activeLine.lineIdx] + curveZ(curX);
    simFocus[f] = Math.hypot(eX2 - curX, eY2 - curY, eZ2 - curCurvedZ) + rackShift;

    const pMat = mat4Perspective(shot.fov, META.width / META.height, 12.0, 3200.0, 0.06);
    const vMat = mat4LookAtRoll([eX2, eY2, eZ2], [tX2, tY2, tZ2], sRoll);
    const vp = mat4Multiply(pMat, vMat);
    const [ndcX, ndcY] = projectToNDC(vp, tX2, tY2, tZ2);
    if (f > 0) {
      simMotionVec[f * 2 + 0] = (ndcX - prevProjX) * 0.5 * 1.9;
      simMotionVec[f * 2 + 1] = (ndcY - prevProjY) * 0.5 * 1.9;
    }
    prevProjX = ndcX;
    prevProjY = ndcY;
  }

  // 4. WebGL2 Setup
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('WebGL2 is required');

  const hasFloatFBO = !!gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('OES_texture_float_linear');
  const anisoExt =
    gl.getExtension('EXT_texture_filter_anisotropic') ||
    gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  const maxAniso = anisoExt ? Math.min(16, gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;

  const progQuad = createProgram(gl, QUAD_VS, QUAD_FS);
  const progSpark = createProgram(gl, SPARK_VS, SPARK_FS);
  const progDof = createProgram(gl, FULLSCREEN_VS, DOF_FS);
  const progBloomExtract = createProgram(gl, FULLSCREEN_VS, BLOOM_EXTRACT_FS);
  const progBlur = createProgram(gl, FULLSCREEN_VS, BLUR_FS);
  const progComposite = createProgram(gl, FULLSCREEN_VS, COMPOSITE_FS);

  const emptyVAO = gl.createVertexArray();
  const quadVerts = buildSubdividedQuad(32, 4);
  const quadVertCount = quadVerts.length / 4;
  const quadVAO = gl.createVertexArray();
  gl.bindVertexArray(quadVAO);
  const quadVBO = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadVBO);
  gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
  gl.bindVertexArray(null);

  const MAX_SPARKS = 96;
  const sparkBuf = new Float32Array(MAX_SPARKS * 8);
  const sparkVAO = gl.createVertexArray();
  const sparkVBO = gl.createBuffer();
  gl.bindVertexArray(sparkVAO);
  gl.bindBuffer(gl.ARRAY_BUFFER, sparkVBO);
  gl.bufferData(gl.ARRAY_BUFFER, sparkBuf.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 32, 28);
  gl.bindVertexArray(null);

  function create2DTexture(w, h, mipmap = true) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mipmap && anisoExt) {
      gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
    }
    return tex;
  }

  for (const pl of parsedLines) {
    if (!pl.blank) pl.tex = create2DTexture(LINE_CANVAS_W, LINE_CANVAS_H, true);
  }

  // ── COMPLETE AUTHENTIC OLED MONITOR BEZEL + VS CODE DESKTOP SHELL (ZERO GRADIENTS!) ──
  // 2288 x 3072 -> exact 4 px per world unit covering IDE_W (572) x IDE_H (768)!
  const SHELL_W = 2288, SHELL_H = 3072;
  const BEZEL = 48; // 12 world-unit crisp solid matte black hardware OLED monitor frame!
  const shellCanvas = document.createElement('canvas');
  shellCanvas.width = SHELL_W; shellCanvas.height = SHELL_H;
  const shellCtx = shellCanvas.getContext('2d');
  const shellTex = create2DTexture(SHELL_W, SHELL_H, true);

  const wyToShell = (wy) => (IDE_TOP - wy) * (SHELL_H / IDE_H);

  const shellBaseCanvas = document.createElement('canvas');
  shellBaseCanvas.width = SHELL_W; shellBaseCanvas.height = SHELL_H;
  {
    const c = shellBaseCanvas.getContext('2d');
    const winX = BEZEL, winY = BEZEL;
    const winW = SHELL_W - BEZEL * 2, winH = SHELL_H - BEZEL * 2;
    const actBarW = 124;
    const sideW = 412;
    const titleH = 92;
    const tabH = 96;
    const crumbH = 68;
    const termTop = wyToShell(-532);
    const statusTop = winY + winH - 84;

    // 0. Physical Matte Black OLED Monitor Hardware Bezel (100% solid flat `#0a0c10` + crisp 1px outer chamfer `#1a1f28`)
    c.fillStyle = '#090b0f';
    c.strokeStyle = '#1c222d';
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(4, 4, SHELL_W - 8, SHELL_H - 8, 34);
    c.fill();
    c.stroke();

    // Inner matte screen recess border (`#141922`)
    c.strokeStyle = '#141922';
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(winX - 2, winY - 2, winW + 4, winH + 4, 14);
    c.stroke();

    // Tiny authentic glowing green monitor power LED + custom studio engraving on bottom hardware chin!
    c.fillStyle = '#3fb950';
    c.beginPath();
    c.arc(SHELL_W - 92, SHELL_H - 24, 6, 0, Math.PI * 2);
    c.fill();
    c.font = `600 19px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#475266';
    c.fillText('ILHMXCV · OLED 240Hz', SHELL_W * 0.5 - 118, SHELL_H - 17);

    // Clip VS Code screen inside monitor panel
    c.save();
    c.beginPath();
    c.roundRect(winX, winY, winW, winH, 12);
    c.clip();

    // 1. Main Editor Body — Pure OLED Jet-Black `#030406`
    c.fillStyle = '#030406';
    c.fillRect(winX, winY, winW, winH);

    // 2. Top Titlebar (`#07080c`)
    c.fillStyle = '#07080c';
    c.fillRect(winX, winY, winW, titleH);
    const dots = ['#e06c75', '#e5c07b', '#98c379'];
    dots.forEach((col, i) => {
      c.fillStyle = col;
      c.globalAlpha = 0.80;
      c.beginPath();
      c.arc(winX + 44 + i * 38, winY + 46, 11, 0, Math.PI * 2);
      c.fill();
    });
    c.globalAlpha = 1.0;

    c.fillStyle = '#0c0f15';
    c.strokeStyle = '#1d2330';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(winX + winW * 0.5 - 380, winY + 18, 760, 56, 12);
    c.fill();
    c.stroke();
    c.font = `500 28px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#8b949e';
    c.fillText('aboutYou.ts — ILHMXCV', winX + winW * 0.5 - 188, winY + 55);

    // 3. Left Activity Bar (`#06070a`)
    c.fillStyle = '#06070a';
    c.fillRect(winX, winY + titleH, actBarW, statusTop - (winY + titleH));
    c.fillStyle = '#61afef';
    c.fillRect(winX, winY + titleH + 22, 5, 76);

    c.strokeStyle = '#d1d5db';
    c.lineWidth = 4;
    c.strokeRect(winX + 36, winY + titleH + 34, 42, 50);
    c.strokeRect(winX + 48, winY + titleH + 46, 42, 50);
    c.strokeStyle = '#4b5563';
    c.beginPath(); c.arc(winX + 58, winY + titleH + 174, 20, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(winX + 73, winY + titleH + 189); c.lineTo(winX + 88, winY + titleH + 204); c.stroke();
    c.beginPath(); c.arc(winX + 46, winY + titleH + 276, 8, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(winX + 78, winY + titleH + 306, 8, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(winX + 46, winY + titleH + 324, 8, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(winX + 46, winY + titleH + 284); c.lineTo(winX + 46, winY + titleH + 316); c.stroke();
    c.strokeStyle = '#4b5563';
    c.strokeRect(winX + 36, winY + titleH + 394, 22, 22);
    c.strokeRect(winX + 64, winY + titleH + 394, 22, 22);
    c.strokeRect(winX + 36, winY + titleH + 422, 22, 22);
    c.strokeRect(winX + 68, winY + titleH + 426, 22, 22);

    // 4. Explorer Sidebar (`#050609`) — Workspace Root: ILHMXCV
    const sideX = winX + actBarW;
    c.fillStyle = '#050609';
    c.fillRect(sideX, winY + titleH, sideW, statusTop - (winY + titleH));
    c.font = `600 24px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#6b7280';
    c.fillText('EXPLORER', sideX + 30, winY + titleH + 48);
    c.font = `700 27px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#e6edf3';
    c.fillText('▾ ILHMXCV', sideX + 24, winY + titleH + 108);

    const treeItems = [
      { indent: 1, icon: '▾', iconCol: '#9ca3af', name: 'src', col: '#cbd5e1' },
      { indent: 2, icon: 'TS', iconCol: '#3178c6', name: 'aboutYou.ts', col: '#f0f6fc', active: true, git: 'M' },
      { indent: 2, icon: 'TS', iconCol: '#56b6c2', name: 'ilhmxcv.ts', col: '#9ca3af' },
      { indent: 2, icon: 'TS', iconCol: '#3178c6', name: 'memory.d.ts', col: '#8b949e' },
      { indent: 1, icon: '{}', iconCol: '#e5c07b', name: 'package.json', col: '#8b949e' },
      { indent: 1, icon: 'M↓', iconCol: '#61afef', name: 'README.md', col: '#8b949e' },
    ];
    treeItems.forEach((it, idx) => {
      const y = winY + titleH + 162 + idx * 58;
      if (it.active) {
        c.fillStyle = '#111622';
        c.fillRect(sideX, y - 38, sideW, 54);
      }
      const ix = sideX + 24 + it.indent * 26;
      c.font = `700 22px "CascadiaCodeLocal", monospace`;
      c.fillStyle = it.iconCol;
      c.fillText(it.icon, ix, y);
      c.font = `500 27px "CascadiaCodeLocal", monospace`;
      c.fillStyle = it.col;
      c.fillText(it.name, ix + 40, y);
      if (it.git) {
        c.font = `700 23px "CascadiaCodeLocal", monospace`;
        c.fillStyle = '#e5c07b';
        c.fillText(it.git, sideX + sideW - 38, y);
      }
    });

    // 5. Editor Tab Strip + Active Tab
    const edX = sideX + sideW;
    const edW = winX + winW - edX;
    c.fillStyle = '#07080c';
    c.fillRect(edX, winY + titleH, edW, tabH);

    c.fillStyle = '#030406';
    c.fillRect(edX, winY + titleH, 390, tabH);
    c.fillStyle = '#61afef';
    c.fillRect(edX, winY + titleH, 390, 4);
    c.fillStyle = '#3178c6';
    c.beginPath(); c.roundRect(edX + 26, winY + titleH + 28, 36, 36, 6); c.fill();
    c.font = `700 21px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#ffffff';
    c.fillText('TS', edX + 32, winY + titleH + 54);
    c.font = `500 30px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#e6edf3';
    c.fillText('aboutYou.ts', edX + 76, winY + titleH + 57);
    c.fillStyle = '#e5c07b';
    c.beginPath(); c.arc(edX + 344, winY + titleH + 47, 7, 0, Math.PI * 2); c.fill();

    // Second open tab: ilhmxcv.ts
    c.fillStyle = '#255c6e';
    c.beginPath(); c.roundRect(edX + 414, winY + titleH + 31, 30, 30, 5); c.fill();
    c.font = `700 18px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#cbd5e1';
    c.fillText('TS', edX + 419, winY + titleH + 53);
    c.font = `500 30px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#6b7280';
    c.fillText('ilhmxcv.ts', edX + 456, winY + titleH + 57);
    c.fillText('×', edX + 662, winY + titleH + 57);

    // 6. Breadcrumbs Strip (`ILHMXCV › src › aboutYou.ts › ƒ aboutYou`)
    c.fillStyle = '#030406';
    c.fillRect(edX, winY + titleH + tabH, edW, crumbH);
    c.font = `500 24px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#79c0ff';
    c.fillText('ILHMXCV', edX + 32, winY + titleH + tabH + 42);
    c.fillStyle = '#6b7280';
    c.fillText('  ›  src  ›  ', edX + 144, winY + titleH + tabH + 42);
    c.fillStyle = '#9ca3af';
    c.fillText('aboutYou.ts', edX + 336, winY + titleH + tabH + 42);
    c.fillStyle = '#6b7280';
    c.fillText('  ›  ', edX + 504, winY + titleH + tabH + 42);
    c.fillStyle = '#c678dd';
    c.fillText('ƒ ', edX + 572, winY + titleH + tabH + 42);
    c.fillStyle = '#61afef';
    c.fillText('aboutYou', edX + 604, winY + titleH + tabH + 42);

    // 7. Integrated Terminal Panel Shell
    c.fillStyle = '#040508';
    c.fillRect(edX, termTop, edW, statusTop - termTop);
    c.font = `600 22px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#4b5563';
    c.fillText('PROBLEMS', edX + 38, termTop + 44);
    c.fillText('OUTPUT', edX + 196, termTop + 44);
    c.fillStyle = '#e6edf3';
    c.fillText('TERMINAL', edX + 326, termTop + 44);
    c.fillStyle = '#61afef';
    c.fillRect(edX + 326, termTop + 56, 108, 3);
    c.fillStyle = '#4b5563';
    c.fillText('DEBUG CONSOLE', edX + 476, termTop + 44);

    // 8. Crisp 1px Solid Hairline Dividers (`#161b24`)
    c.fillStyle = '#161b24';
    c.fillRect(winX, winY + titleH, winW, 2);
    c.fillRect(sideX, winY + titleH, 2, statusTop - (winY + titleH));
    c.fillRect(edX, winY + titleH, 2, statusTop - (winY + titleH));
    c.fillRect(edX, winY + titleH + tabH, edW, 2);
    c.fillRect(edX, winY + titleH + tabH + crumbH, edW, 2);
    c.fillRect(edX + 390, winY + titleH, 2, tabH);
    c.fillRect(edX, termTop, edW, 2);
    c.fillRect(winX + winW - 220, winY + titleH + tabH + crumbH, 2, termTop - (winY + titleH + tabH + crumbH));
    c.fillRect(winX, statusTop, winW, 2);

    c.restore();
  }

  let lastShellUpdateFrame = -1;
  function updateShellTexture(t, f0, activeLineIdx, activeCol, kick) {
    if (f0 === lastShellUpdateFrame) return;
    lastShellUpdateFrame = f0;

    const c = shellCtx;
    c.clearRect(0, 0, SHELL_W, SHELL_H);
    c.drawImage(shellBaseCanvas, 0, 0);

    const winX = BEZEL, winY = BEZEL;
    const winW = SHELL_W - BEZEL * 2, winH = SHELL_H - BEZEL * 2;
    const titleH = 92;
    const edX = winX + 124 + 412;
    const termTop = wyToShell(-532);
    const statusTop = winY + winH - 84;

    // Live Git changes badge on Activity Bar (ticks 1 -> 2 when climax `null -> "you"` commits!)
    const gitCount = t >= 31.62 ? '2' : '1';
    c.fillStyle = t >= 31.62 ? '#d29922' : '#3178c6';
    c.beginPath(); c.arc(winX + 86, winY + titleH + 320, 16, 0, Math.PI * 2); c.fill();
    c.font = `700 22px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#ffffff';
    c.fillText(gitCount, winX + 79, winY + titleH + 328);

    // Live Minimap
    const mmX = winX + winW - 208;
    const mmTop = winY + 278;
    const vpY = clamp(mmTop + activeLineIdx * 40 - 40, mmTop, termTop - 160);
    c.fillStyle = 'rgba(97, 175, 239, 0.08)';
    c.fillRect(mmX - 8, vpY, 206, 150);

    for (const pl of parsedLines) {
      if (pl.blank || t < pl.lineStartT) continue;
      const y = mmTop + pl.lineIdx * 40;
      for (const ch of pl.chars) {
        if (t < ch.tAppear || ch.ch === ' ') continue;
        c.fillStyle = ch.colorHex;
        c.globalAlpha = pl.lineIdx === activeLineIdx ? 0.80 : 0.36;
        c.fillRect(mmX + ch.col * 4.4, y, 3.6, 8);
      }
    }
    c.globalAlpha = 1.0;

    // Live Integrated Terminal (`ilhmxcv@dev ~/ILHMXCV`)
    const termLines = [
      { t0: 0.2,  t1: 0.6,  prefix: 'ilhmxcv@dev ', pCol: '#98c379', text: '~/ILHMXCV (main*) $ bun run aboutYou.ts', col: '#d1d5db' },
      { t0: 7.45, t1: 7.9,  prefix: 'warn ',        pCol: '#e5c07b', text: 'memory reference "about you" cannot be freed', col: '#9ca3af' },
      { t0: 15.3, t1: 15.8, prefix: 'err  ',        pCol: '#ff4769', text: 'ReferenceError: detail undefined, feeling persists', col: '#fca5a5' },
      { t0: 31.7, t1: 32.3, prefix: 'info ',        pCol: '#61afef', text: 'resolved -> return i.thinkAbout("you")', col: '#e5c07b' },
      { t0: 37.2, t1: 37.8, prefix: '✓ ',           pCol: '#98c379', text: 'compiled by ILHMXCV in 96ms · 1 eternal memory retained', col: '#98c379' },
    ];
    c.font = `500 25px "CascadiaCodeLocal", monospace`;
    let rowIdx = 0;
    for (const tl of termLines) {
      if (t < tl.t0) continue;
      const u = clamp((t - tl.t0) / (tl.t1 - tl.t0));
      const shown = tl.text.slice(0, Math.floor(u * tl.text.length));
      const ty = termTop + 104 + rowIdx * 46;
      c.fillStyle = tl.pCol;
      c.fillText(tl.prefix, edX + 38, ty);
      const pw = c.measureText(tl.prefix).width;
      c.fillStyle = tl.col;
      c.fillText(shown, edX + 38 + pw, ty);
      rowIdx++;
    }

    // Live Status Bar (clipped to window bottom corners)
    c.save();
    c.beginPath();
    c.roundRect(winX, winY, winW, winH, 12);
    c.clip();
    c.fillStyle = '#07090e';
    c.fillRect(winX, statusTop + 2, winW, 82);
    c.fillStyle = '#1f4e79';
    c.fillRect(winX, statusTop + 2, 168, 82);
    c.font = `600 25px "CascadiaCodeLocal", monospace`;
    c.fillStyle = '#e6edf3';
    c.fillText('⎇ main*', winX + 26, statusTop + 50);

    const errCount = t >= 37.15 ? 0 : t >= 15.05 ? 2 : t >= 6.95 ? 1 : 0;
    c.fillStyle = errCount > 0 ? '#ff4769' : '#98c379';
    c.fillText(`⊗ ${errCount}`, winX + 204, statusTop + 50);
    c.fillStyle = '#e5c07b';
    c.fillText(`⚠ 0`, winX + 294, statusTop + 50);

    // Native VS Code User / Profile Badge (`@ILHMXCV`) + Beat-Synced Live Heartbeat Dot
    c.fillStyle = '#79c0ff';
    c.fillText('@ILHMXCV', winX + 392, statusTop + 50);

    const beatDotR = 5.5 + kick * 2.8;
    c.fillStyle = kick > 0.35 ? '#e5c07b' : '#56b6c2';
    c.beginPath();
    c.arc(winX + 558, statusTop + 42, beatDotR, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#6b7280';
    c.fillText('96 BPM', winX + 576, statusTop + 50);

    const lnStr = `Ln ${String(activeLineIdx + 1).padStart(2, '0')}, Col ${String(activeCol).padStart(2, '0')}    Spaces: 2    UTF-8    TypeScript    ILHMXCV`;
    c.fillStyle = '#8b949e';
    const rw = c.measureText(lnStr).width;
    c.fillText(lnStr, winX + winW - 38 - rw, statusTop + 50);
    c.restore();

    gl.bindTexture(gl.TEXTURE_2D, shellTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, shellCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  // Sleek Refined Solid Flat VS Code Caret Texture (ZERO gradients, clean modern width!)
  const cursorCanvas = document.createElement('canvas');
  cursorCanvas.width = 256; cursorCanvas.height = 256;
  {
    const c = cursorCanvas.getContext('2d');
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(96, 30, 64, 196, 6);
    c.fill();
  }
  const cursorTex = create2DTexture(256, 256, true);
  gl.bindTexture(gl.TEXTURE_2D, cursorTex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cursorCanvas);
  gl.generateMipmap(gl.TEXTURE_2D);

  // Authentic Solid Dark VS Code IntelliSense Menu (ZERO gradients!)
  const acCanvas = document.createElement('canvas');
  acCanvas.width = 1024; acCanvas.height = 440;
  const acCtx = acCanvas.getContext('2d');
  const acTex = create2DTexture(1024, 440, true);

  // Framebuffers
  let fboW = 0, fboH = 0;
  let sceneFBO, sceneColorTex, sceneCocTex;
  let dofFBO, dofTex;
  let mistA, mistB;
  let glowTightA, glowTightB, glowMidA, glowMidB, glowWideA, glowWideB;
  let anamA, anamB;

  function makeRenderTex(w, h, hdr) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (hdr && hasFloatFBO) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  function makeFboPair(w, h) {
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    const tex = makeRenderTex(w, h, true);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fbo, tex, w, h };
  }

  function ensureFramebuffers(w, h) {
    if (w === fboW && h === fboH) return;
    fboW = w; fboH = h;

    sceneFBO = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO);
    sceneColorTex = makeRenderTex(w, h, true);
    sceneCocTex = makeRenderTex(w, h, false);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneColorTex, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, sceneCocTex, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);

    dofFBO = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, dofFBO);
    dofTex = makeRenderTex(w, h, true);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dofTex, 0);

    mistA      = makeFboPair(w >> 1, h >> 1);
    mistB      = makeFboPair(w >> 1, h >> 1);
    glowTightA = makeFboPair(w >> 1, h >> 1);
    glowTightB = makeFboPair(w >> 1, h >> 1);
    glowMidA   = makeFboPair(w >> 2, h >> 2);
    glowMidB   = makeFboPair(w >> 2, h >> 2);
    glowWideA  = makeFboPair(w >> 3, h >> 3);
    glowWideB  = makeFboPair(w >> 3, h >> 3);
    anamA      = makeFboPair(w >> 2, h >> 2);
    anamB      = makeFboPair(w >> 2, h >> 2);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  // ── Draw Authentic Colorful VS Code Line (with Keystroke Phosphor Flash, `you` Occurrence Boxes & GitLens ILHMXCV!) ──
  function updateLineTexture(pl, t, isActiveLine, youHighlightOn) {
    if (pl.blank || t < pl.lineStartT - 0.30) return false;

    const settleCutoff = Math.max(
      pl.lineEndT + 0.70,
      pl.squiggle ? pl.squiggle.tStart + 0.75 : 0,
      pl.badge ? pl.badge.tStart + 0.65 : 0,
      pl.liveReplace ? pl.liveReplace.tReplaceAt + 0.55 : 0
    );
    const activeStateChanged = pl.lastWasActive !== isActiveLine;
    const youStateChanged = pl.youSpans.length > 0 && pl.lastYouHighlight !== youHighlightOn;
    const needsDynamic = isActiveLine || t <= settleCutoff || activeStateChanged || youStateChanged || !!pl.squiggle;
    if (!needsDynamic && pl.settledCached) return true;
    pl.lastWasActive = isActiveLine;
    pl.lastYouHighlight = youHighlightOn;

    const c = pl.ctx;
    c.clearRect(0, 0, LINE_CANVAS_W, LINE_CANVAS_H);

    const lineFade = smoothstep(pl.lineStartT - 0.22, pl.lineStartT + 0.08, t);

    // Measure freshest keystroke age on this line to drive tactile gutter pulse!
    let freshestKeyAge = 99.0;
    for (let i = 0; i < pl.chars.length; i++) {
      const a = t - pl.chars[i].tAppear;
      if (a >= 0 && a < freshestKeyAge) freshestKeyAge = a;
    }
    const keyPulse = freshestKeyAge < 0.20 ? Math.exp(-freshestKeyAge / 0.065) : 0.0;

    if (isActiveLine) {
      const actA = smoothstep(pl.lineStartT - 0.14, pl.lineStartT + 0.12, t);
      c.fillStyle = `rgba(18, 24, 36, ${0.42 * actA})`;
      c.fillRect(104, 62, 2360, 152);
      c.fillStyle = `rgba(97, 175, 239, ${(0.34 + keyPulse * 0.52) * actA})`;
      c.fillRect(104, 62, 6, 152);
      c.fillStyle = `rgba(42, 54, 74, ${(0.40 + keyPulse * 0.20) * actA})`;
      c.fillRect(104, 62, 2360, 2);
      c.fillRect(104, 212, 2360, 2);
    }

    c.globalAlpha = lineFade;
    const isModified = pl.liveReplace && t >= pl.liveReplace.tReplaceAt;
    c.fillStyle = isModified ? '#d29922' : '#2ea043';
    c.fillRect(236, 62, 6, 152);

    c.font = `500 60px "CascadiaCodeLocal", monospace`;
    c.textBaseline = 'alphabetic';
    c.fillStyle = isActiveLine ? '#8b949e' : '#30363d';
    c.fillText(pl.num, 132, BASELINE_Y - 8);

    if (pl.lineIdx === 0) {
      c.font = `500 44px "CascadiaCodeLocal", monospace`;
      c.fillStyle = '#484f58';
      c.fillText('⌄', 206, BASELINE_Y - 12);
    }

    if (pl.indentCols > 0) {
      c.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      c.lineWidth = 2.5;
      for (let g = 0; g < pl.indentCols; g += 2) {
        const gx = CODE_START_PX + g * charAdvPx + 4;
        c.beginPath();
        c.moveTo(gx, 48);
        c.lineTo(gx, 232);
        c.stroke();
      }
    }
    c.globalAlpha = 1.0;

    const lr = pl.liveReplace;
    const inOldPhase = lr && t >= lr.tOldStart && t < lr.tReplaceAt;

    // Authentic VS Code Symbol-Occurrence Highlight Boxes around matching `you` tokens during climax!
    if (youHighlightOn && !inOldPhase && pl.youSpans.length > 0 && t >= pl.lineEndT - 0.15) {
      const occFade = smoothstep(31.62, 31.88, t);
      if (occFade > 0.01) {
        c.save();
        for (const sp of pl.youSpans) {
          const sx = CODE_START_PX + sp.col0 * charAdvPx - 5;
          const sw = (sp.col1 - sp.col0) * charAdvPx + 10;
          c.fillStyle = `rgba(97, 175, 239, ${0.14 * occFade})`;
          c.strokeStyle = `rgba(97, 175, 239, ${0.48 * occFade})`;
          c.lineWidth = 2.5;
          c.beginPath();
          c.roundRect(sx, 78, sw, 118, 7);
          c.fill();
          c.stroke();
        }
        c.restore();
      }
    }

    let lastVisibleX = CODE_START_PX + pl.indentCols * charAdvPx;
    let openQuoteVisible = false;
    let closeQuoteTyped = false;

    for (let i = 0; i < pl.chars.length; i++) {
      const chObj = pl.chars[i];
      if (inOldPhase && chObj.col >= pl.indentCols + lr.colStart) continue;

      const age = t - chObj.tAppear;
      if (age < 0) {
        if (chObj.ch === '"') closeQuoteTyped = false;
        continue;
      }

      if (chObj.ch === '"') {
        openQuoteVisible = !openQuoteVisible;
        if (!openQuoteVisible) closeQuoteTyped = true;
      }

      const x = CODE_START_PX + chObj.col * charAdvPx;
      lastVisibleX = x + charAdvPx;
      if (chObj.ch === ' ') continue;

      if ((chObj.ch === ')' || chObj.ch === '}') && age < 0.55) {
        const brA = (1 - age / 0.55) * 0.32;
        c.fillStyle = `rgba(229, 192, 123, ${brA * 0.35})`;
        c.strokeStyle = `rgba(229, 192, 123, ${brA})`;
        c.lineWidth = 2.5;
        c.beginPath();
        c.roundRect(x - 3, 76, charAdvPx + 6, 122, 6);
        c.fill();
        c.stroke();
      }

      let dy = 0, scale = 1.0, alpha = 1.0;
      if (age < 0.14) {
        const p = age / 0.14;
        const env = Math.exp(-10.5 * p);
        dy = 17.0 * env * Math.cos(12.5 * p);
        scale = 1.0 + (chObj.snapIn ? 0.16 : 0.10) * env;
        alpha = clamp(age / 0.024);
      }

      c.save();
      c.font = chObj.italic ? fontItalic : fontNormal;
      c.textBaseline = 'alphabetic';
      c.translate(x + charAdvPx * 0.5, BASELINE_Y - 34 + dy);
      c.scale(scale, scale);
      c.globalAlpha = alpha;
      c.fillStyle = chObj.colorHex;
      c.fillText(chObj.ch, -charAdvPx * 0.5, 34);

      // Tactile OLED keystroke phosphor flash-in (brief crisp white snap on landing, zero gradients!)
      if (age < 0.085) {
        const flashA = Math.pow(1.0 - age / 0.085, 2.0) * 0.42 * alpha;
        c.globalAlpha = flashA;
        c.fillStyle = '#ffffff';
        c.fillText(chObj.ch, -charAdvPx * 0.5, 34);
      }
      c.restore();
    }

    if (isActiveLine && openQuoteVisible && !closeQuoteTyped && !inOldPhase) {
      c.save();
      c.font = fontNormal;
      c.globalAlpha = 0.34;
      c.fillStyle = PALETTE.strGold;
      c.fillText('"', lastVisibleX + charAdvPx * 0.35, BASELINE_Y);
      c.restore();
    }

    if (inOldPhase) {
      const baseX = CODE_START_PX + (pl.indentCols + lr.colStart) * charAdvPx;
      const pOld = clamp((t - lr.tOldStart) / (lr.tOldEnd - lr.tOldStart));
      const count = Math.floor(pOld * lr.oldText.length);
      const shown = lr.oldText.slice(0, count);

      if (t >= lr.tSelectStart) {
        const selU = smoothstep(lr.tSelectStart, lr.tReplaceAt - 0.06, t);
        const selW = lr.oldText.length * charAdvPx * selU;
        c.fillStyle = 'rgba(38, 79, 120, 0.72)';
        c.beginPath();
        c.roundRect(baseX - 4, 72, selW + 8, 128, 6);
        c.fill();
      }

      c.font = fontNormal;
      c.fillStyle = PALETTE[lr.oldColor] || PALETTE.orange;
      c.fillText(shown, baseX, BASELINE_Y);
      c.save();
      c.globalAlpha = 0.36;
      c.fillStyle = PALETTE.brGold;
      c.fillText(')', baseX + Math.max(count, lr.oldText.length) * charAdvPx + 8, BASELINE_Y);
      c.restore();
      lastVisibleX = baseX + count * charAdvPx;
    }

    if (pl.squiggle && t >= pl.squiggle.tStart) {
      const sqProg = smoothstep(pl.squiggle.tStart, pl.squiggle.tStart + 0.38, t);
      const x0 = CODE_START_PX + (pl.indentCols + pl.squiggle.startChar) * charAdvPx;
      const x1 = x0 + (pl.squiggle.endChar - pl.squiggle.startChar) * charAdvPx * sqProg;
      c.save();
      c.strokeStyle = pl.squiggle.color;
      c.lineWidth = 4.5;
      c.beginPath();
      for (let wx = x0; wx <= x1; wx += 4) {
        const wy = BASELINE_Y + 18 + Math.sin(((wx - x0) / 16) * Math.PI * 2) * 4.5;
        if (wx === x0) c.moveTo(wx, wy);
        else c.lineTo(wx, wy);
      }
      c.stroke();
      c.restore();
    }

    if (pl.badge && t >= pl.badge.tStart) {
      const ageB = t - pl.badge.tStart;
      const slideX = (1 - smoothstep(0, 0.24, ageB)) * 28;
      const alphaB = smoothstep(0, 0.16, ageB);

      c.save();
      c.font = `500 50px "CascadiaCodeLocal", monospace`;
      const padX = 24;
      const tw = c.measureText(pl.badge.text).width;
      const bx = lastVisibleX + 46 + slideX;
      const by = BASELINE_Y - 76;
      const bw = tw + padX * 2;
      const bh = 88;

      const [r, g, b] = hexToRgb01(pl.badge.color);
      const rgbStr = `${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}`;

      c.globalAlpha = alphaB * 0.96;
      c.fillStyle = `rgba(${rgbStr}, 0.14)`;
      c.strokeStyle = `rgba(${rgbStr}, 0.50)`;
      c.lineWidth = 2.5;
      c.beginPath();
      c.roundRect(bx, by, bw, bh, 12);
      c.fill();
      c.stroke();

      c.fillStyle = pl.badge.color;
      c.fillText(pl.badge.text, bx + padX, by + 60);
      c.restore();
    }

    gl.bindTexture(gl.TEXTURE_2D, pl.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, pl.offCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);

    pl.settledCached = !needsDynamic;
    return true;
  }

  // ── Draw Authentic Solid Dark VS Code IntelliSense Menu (ZERO Gradients!) ──
  function updateAutocompleteTexture(ac, t) {
    const c = acCtx;
    c.clearRect(0, 0, 1024, 440);

    c.fillStyle = '#0e1117';
    c.strokeStyle = '#2d3542';
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(12, 12, 1000, 388, 14);
    c.fill();
    c.stroke();

    const flashAccept = t >= ac.tAccept ? Math.exp(-(t - ac.tAccept) / 0.12) : 0;
    const selRow = t < ac.tSelect ? 1.0 : lerp(1.0, 0.0, smoothstep(ac.tSelect, ac.tSelect + 0.14, t));
    const selY = 32 + selRow * 116;

    c.fillStyle = flashAccept > 0.08 ? '#1b5a96' : '#0f3b68';
    c.beginPath();
    c.roundRect(24, selY, 976, 104, 8);
    c.fill();
    c.fillStyle = '#61afef';
    c.fillRect(24, selY + 12, 6, 80);

    ac.items.forEach((item, idx) => {
      const ry = 32 + idx * 116;
      const isSelected = Math.abs(idx - selRow) < 0.5;

      c.strokeStyle = item.color;
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(54, ry + 24, 54, 54, 8);
      c.stroke();
      c.font = `600 32px "CascadiaCodeLocal", monospace`;
      c.fillStyle = item.color;
      c.fillText(item.kind, 72, ry + 62);

      c.font = `500 44px "CascadiaCodeLocal", monospace`;
      c.fillStyle = isSelected ? '#f0f6fc' : '#8b949e';
      c.fillText(item.label, 128, ry + 67);

      c.font = `500 32px "CascadiaCodeLocal", monospace`;
      c.fillStyle = isSelected ? '#79c0ff' : '#4b5563';
      const sw = c.measureText(item.sig).width;
      c.fillText(item.sig, 956 - sw, ry + 64);
    });

    gl.bindTexture(gl.TEXTURE_2D, acTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, acCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  const uLocCache = new WeakMap();
  function U(prog, name) {
    let map = uLocCache.get(prog);
    if (!map) { map = new Map(); uLocCache.set(prog, map); }
    if (!map.has(name)) map.set(name, gl.getUniformLocation(prog, name));
    return map.get(name);
  }

  function blurPingPong(srcTex, fboA, fboB, passes, spreadX, spreadY) {
    gl.useProgram(progBlur);
    gl.uniform1i(U(progBlur, 'uTex'), 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.viewport(0, 0, fboA.w, fboA.h);
    let currentIn = srcTex;
    for (let it = 0; it < passes; it++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fboB.fbo);
      gl.bindTexture(gl.TEXTURE_2D, currentIn);
      gl.uniform2f(U(progBlur, 'uDir'), spreadX / fboA.w, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fboA.fbo);
      gl.bindTexture(gl.TEXTURE_2D, fboB.tex);
      gl.uniform2f(U(progBlur, 'uDir'), 0, spreadY / fboA.h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      currentIn = fboA.tex;
    }
  }

  // ── Pure Deterministic 120fps Frame Renderer ──
  function renderAtTime(rawT) {
    const t = clamp(rawT, 0, META.duration);
    const w = canvas.width, h = canvas.height;
    ensureFramebuffers(w, h);

    const exactFrame = t * META.fps;
    const f0 = Math.min(N - 2, Math.max(0, Math.floor(exactFrame)));
    const f1 = f0 + 1;
    const frac = exactFrame - f0;

    const eye = [
      lerp(simEye[f0 * 3 + 0], simEye[f1 * 3 + 0], frac),
      lerp(simEye[f0 * 3 + 1], simEye[f1 * 3 + 1], frac),
      lerp(simEye[f0 * 3 + 2], simEye[f1 * 3 + 2], frac),
    ];
    const target = [
      lerp(simTarget[f0 * 3 + 0], simTarget[f1 * 3 + 0], frac),
      lerp(simTarget[f0 * 3 + 1], simTarget[f1 * 3 + 1], frac),
      lerp(simTarget[f0 * 3 + 2], simTarget[f1 * 3 + 2], frac),
    ];
    const roll = lerp(simRoll[f0], simRoll[f1], frac);
    const fov = lerp(simFov[f0], simFov[f1], frac);
    const focusDist = lerp(simFocus[f0], simFocus[f1], frac);
    const activeLineIdx = simActiveLine[f0];
    const activeCol = simActiveCol[f0];

    const envIdx = Math.min(envelopes.kick_120hz.length - 1, f0);
    const kick = envelopes.kick_120hz[envIdx] || 0;

    const curX = lerp(simCurPos[f0 * 2 + 0], simCurPos[f1 * 2 + 0], frac);
    const curY = lerp(simCurPos[f0 * 2 + 1], simCurPos[f1 * 2 + 1], frac);
    const curZ = lerp(
      simLineZ[f0 * parsedLines.length + activeLineIdx],
      simLineZ[f1 * parsedLines.length + activeLineIdx],
      frac
    );
    const curR = lerp(simCurColor[f0 * 3 + 0], simCurColor[f1 * 3 + 0], frac);
    const curG = lerp(simCurColor[f0 * 3 + 1], simCurColor[f1 * 3 + 1], frac);
    const curB = lerp(simCurColor[f0 * 3 + 2], simCurColor[f1 * 3 + 2], frac);

    let impactPulse = 0;
    for (const ic of IMPACT_TIMES) {
      const age = t - ic.t;
      if (age >= 0 && age < 0.85) {
        impactPulse = Math.max(impactPulse, Math.exp(-age / 0.15) * ic.s);
      }
    }

    let errorGlitch = 0;
    for (const gw of ERROR_GLITCH_WINDOWS) {
      if (t >= gw.t0 && t <= gw.t1) {
        const u = (t - gw.t0) / (gw.t1 - gw.t0);
        errorGlitch = Math.max(errorGlitch, Math.sin(u * Math.PI) * gw.strength);
      }
    }

    const proj = mat4Perspective(fov, w / h, 12.0, 3200.0, 0.06);
    const view = mat4LookAtRoll(eye, target, roll);
    const dofRange = lerp(46.0, 150.0, clamp((focusDist - 240.0) / 520.0));

    const youHighlightOn = t >= 31.64;
    const visibleLines = [];
    for (let i = 0; i < parsedLines.length; i++) {
      const pl = parsedLines[i];
      if (pl.blank) continue;
      if (updateLineTexture(pl, t, i === activeLineIdx, youHighlightOn)) {
        visibleLines.push(pl);
      }
    }
    updateShellTexture(t, f0, activeLineIdx, activeCol, kick);

    // ──────────── PASS 1: 1800R CURVED OLED MONITOR + RGB SUBPIXELS -> HDR MRT ────────────
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(progQuad);
    gl.bindVertexArray(quadVAO);
    gl.uniformMatrix4fv(U(progQuad, 'uProj'), false, proj);
    gl.uniformMatrix4fv(U(progQuad, 'uView'), false, view);
    gl.uniform1f(U(progQuad, 'uCurveK'), MONITOR_CURVE_K);
    gl.uniform1f(U(progQuad, 'uFocusDist'), focusDist);
    gl.uniform1f(U(progQuad, 'uDofRange'), dofRange);
    gl.uniform1f(U(progQuad, 'uTime'), t);
    gl.uniform1i(U(progQuad, 'uTex'), 0);
    gl.activeTexture(gl.TEXTURE0);

    // 1A. Complete Curved OLED Monitor Bezel + Authentic VS Code IDE Shell (`Z = -3.0`)
    gl.bindTexture(gl.TEXTURE_2D, shellTex);
    gl.uniformMatrix4fv(U(progQuad, 'uModel'), false, mat4ModelTS(IDE_CX, IDE_CY, -3.0, IDE_W, IDE_H));
    gl.uniform4f(U(progQuad, 'uTint'), 1.0, 1.0, 1.0, 1.0);
    gl.uniform1f(U(progQuad, 'uBaseBlur'), 0.0);
    gl.uniform1f(U(progQuad, 'uEmissive'), 0.0);
    gl.uniform1f(U(progQuad, 'uIsReflection'), 0.0);
    gl.uniform1f(U(progQuad, 'uIsShadow'), 0.0);
    gl.uniform1f(U(progQuad, 'uSubpixelMix'), 0.72);
    gl.drawArrays(gl.TRIANGLES, 0, quadVertCount);

    // 1B. Glossy OLED Mirror Reflection beneath Elevated Active Line (`Z = -1.5`)
    const actPl = parsedLines[activeLineIdx];
    if (actPl && actPl.reflection && !actPl.blank && actPl.tex) {
      const rModel = mat4ModelTS(quadCenterX, actPl.worldY - 17.5, -1.5, quadWorldW, -quadWorldH * 0.66);
      gl.bindTexture(gl.TEXTURE_2D, actPl.tex);
      gl.uniformMatrix4fv(U(progQuad, 'uModel'), false, rModel);
      gl.uniform4f(U(progQuad, 'uTint'), 0.92, 0.95, 1.0, 0.16);
      gl.uniform1f(U(progQuad, 'uBaseBlur'), 0.34);
      gl.uniform1f(U(progQuad, 'uEmissive'), 0.0);
      gl.uniform1f(U(progQuad, 'uIsReflection'), 1.0);
      gl.uniform1f(U(progQuad, 'uIsShadow'), 0.0);
      gl.uniform1f(U(progQuad, 'uSubpixelMix'), 0.55);
      gl.drawArrays(gl.TRIANGLES, 0, quadVertCount);
    }

    // 1C. Inactive Colorful VS Code Lines (`Z ≈ 0`) with World-Space RGB Subpixel Matrix!
    gl.uniform1f(U(progQuad, 'uIsReflection'), 0.0);
    for (const pl of visibleLines) {
      if (pl.lineIdx === activeLineIdx) continue;
      const lineDist = Math.abs(pl.lineIdx - activeLineIdx);
      const lz = lerp(
        simLineZ[f0 * parsedLines.length + pl.lineIdx],
        simLineZ[f1 * parsedLines.length + pl.lineIdx],
        frac
      );
      const dim = clamp(0.82 - lineDist * 0.072, 0.28, 0.82);
      const lineBlur = clamp((lineDist - 0.9) * 0.15, 0.0, 0.65);

      gl.bindTexture(gl.TEXTURE_2D, pl.tex);
      gl.uniformMatrix4fv(U(progQuad, 'uModel'), false, mat4ModelTS(quadCenterX, pl.worldY, lz, quadWorldW, quadWorldH));
      gl.uniform4f(U(progQuad, 'uTint'), dim, dim, dim, 1.0);
      gl.uniform1f(U(progQuad, 'uBaseBlur'), lineBlur);
      gl.uniform1f(U(progQuad, 'uEmissive'), 0.0);
      gl.uniform1f(U(progQuad, 'uIsShadow'), 0.0);
      gl.uniform1f(U(progQuad, 'uSubpixelMix'), 0.95);
      gl.drawArrays(gl.TRIANGLES, 0, quadVertCount);
    }

    // 1D. ELEVATED ACTIVE HERO LINE (`Z = +7.5`) + Soft 3D Cast Shadow (`Z = +0.5`) + 3D Bevel Depth Slice!
    if (actPl && !actPl.blank && actPl.tex) {
      gl.bindTexture(gl.TEXTURE_2D, actPl.tex);

      gl.uniformMatrix4fv(U(progQuad, 'uModel'), false, mat4ModelTS(quadCenterX + 1.8, actPl.worldY - 2.4, 0.5, quadWorldW, quadWorldH));
      gl.uniform4f(U(progQuad, 'uTint'), 0, 0, 0, 0.65);
      gl.uniform1f(U(progQuad, 'uIsShadow'), 1.0);
      gl.uniform1f(U(progQuad, 'uSubpixelMix'), 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, quadVertCount);

      gl.uniform1f(U(progQuad, 'uIsShadow'), 0.0);
      gl.uniformMatrix4fv(U(progQuad, 'uModel'), false, mat4ModelTS(quadCenterX, actPl.worldY, curZ - 1.5, quadWorldW, quadWorldH));
      gl.uniform4f(U(progQuad, 'uTint'), 0.24, 0.27, 0.34, 0.78);
      gl.uniform1f(U(progQuad, 'uBaseBlur'), 0.0);
      gl.uniform1f(U(progQuad, 'uEmissive'), 0.0);
      gl.uniform1f(U(progQuad, 'uSubpixelMix'), 0.4);
      gl.drawArrays(gl.TRIANGLES, 0, quadVertCount);

      // Razor-sharp active hero line with full crisp RGB OLED subpixel lattice!
      gl.uniformMatrix4fv(U(progQuad, 'uModel'), false, mat4ModelTS(quadCenterX, actPl.worldY, curZ, quadWorldW, quadWorldH));
      gl.uniform4f(U(progQuad, 'uTint'), 1.0, 1.0, 1.0, 1.0);
      gl.uniform1f(U(progQuad, 'uBaseBlur'), 0.0);
      gl.uniform1f(U(progQuad, 'uEmissive'), 0.16 + impactPulse * 0.16);
      gl.uniform1f(U(progQuad, 'uSubpixelMix'), 1.0);
      gl.drawArrays(gl.TRIANGLES, 0, quadVertCount);
    }

    // 1E. Sleek Refined Caret with Balanced Toned-Down Glow + Smooth 120fps Trail (`Z = curZ + 1.2`)
    gl.bindTexture(gl.TEXTURE_2D, cursorTex);
    gl.uniform1f(U(progQuad, 'uBaseBlur'), 0.0);
    gl.uniform1f(U(progQuad, 'uSubpixelMix'), 0.85);
    const blink = 0.90 + 0.10 * Math.sin(t * 10.0);
    const curFade = smoothstep(META.duration, META.duration - 1.0, t);

    for (let k = 8; k >= 0; k--) {
      const sf = Math.max(0, f0 - k);
      const cx = k === 0 ? curX : simCurPos[sf * 2 + 0];
      const cy = k === 0 ? curY : simCurPos[sf * 2 + 1];
      const isHead = k === 0;
      const trailA = isHead ? 0.96 : Math.pow(1.0 - k / 9.0, 2.3) * 0.18;

      const cModel = mat4ModelTS(cx + 3.0, cy + 1.0, curZ + 1.2, isHead ? 8.6 : 7.4, isHead ? 18.4 : 16.0);
      gl.uniformMatrix4fv(U(progQuad, 'uModel'), false, cModel);
      gl.uniform4f(U(progQuad, 'uTint'), curR, curG, curB, trailA * blink * curFade);
      gl.uniform1f(U(progQuad, 'uEmissive'), isHead ? 1.02 + kick * 0.18 : 0.24);
      gl.drawArrays(gl.TRIANGLES, 0, quadVertCount);
    }

    // 1F. 3D Floating Solid Dark VS Code IntelliSense Menu (`Z = +24` + Cast Shadow at `Z = +9`!)
    for (const pl of parsedLines) {
      if (!pl.autocomplete) continue;
      const ac = pl.autocomplete;
      if (t < ac.tOpen || t > ac.tAccept + 0.42) continue;

      updateAutocompleteTexture(ac, t);
      const openAge = t - ac.tOpen;
      const openScale = lerp(0.90, 1.0, smoothstep(0, 0.14, openAge));
      const vis = smoothstep(0, 0.08, openAge) * smoothstep(ac.tAccept + 0.40, ac.tAccept + 0.12, t);

      const ax = (pl.indentCols + ac.anchorChar - CENTER_COL) * CHAR_ADV_3D + 12;
      const ay = pl.worldY - 32 - (1 - openScale) * 18;

      gl.bindTexture(gl.TEXTURE_2D, acTex);

      gl.uniformMatrix4fv(U(progQuad, 'uModel'), false, mat4ModelTS(ax + 5.0, ay - 6.0, 9.0, 95 * openScale, 42 * openScale));
      gl.uniform4f(U(progQuad, 'uTint'), 0, 0, 0, vis * 0.78);
      gl.uniform1f(U(progQuad, 'uIsShadow'), 1.0);
      gl.uniform1f(U(progQuad, 'uSubpixelMix'), 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, quadVertCount);

      gl.uniform1f(U(progQuad, 'uIsShadow'), 0.0);
      gl.uniformMatrix4fv(U(progQuad, 'uModel'), false, mat4ModelTS(ax, ay, 24.0, 92 * openScale, 40 * openScale));
      gl.uniform4f(U(progQuad, 'uTint'), 1, 1, 1, vis);
      gl.uniform1f(U(progQuad, 'uBaseBlur'), 0.0);
      gl.uniform1f(U(progQuad, 'uEmissive'), 0.0);
      gl.uniform1f(U(progQuad, 'uSubpixelMix'), 0.85);
      gl.drawArrays(gl.TRIANGLES, 0, quadVertCount);
    }

    // 1G. Crisp Motivated Hero Keystroke Micro-Sparks
    gl.blendFunc(gl.ONE, gl.ONE);
    let sCount = 0;
    for (let i = 0; i < keystrokeSparks.length && sCount < MAX_SPARKS; i++) {
      const sp = keystrokeSparks[i];
      const age = t - sp.t0;
      if (age < 0 || age > sp.life) continue;
      const u = age / sp.life;
      const drag = (1 - Math.exp(-3.2 * age)) / 3.2;
      const o = sCount * 8;
      sparkBuf[o + 0] = sp.x0 + sp.vx * drag;
      sparkBuf[o + 1] = sp.y0 + sp.vy * drag;
      sparkBuf[o + 2] = sp.z0 + sp.vz * drag;
      sparkBuf[o + 3] = sp.rgb[0] * 1.45;
      sparkBuf[o + 4] = sp.rgb[1] * 1.45;
      sparkBuf[o + 5] = sp.rgb[2] * 1.45;
      sparkBuf[o + 6] = (1 - u) * (1 - u) * 0.80;
      sparkBuf[o + 7] = sp.size * (1 - u * 0.5);
      sCount++;
    }
    if (sCount > 0) {
      gl.useProgram(progSpark);
      gl.bindVertexArray(sparkVAO);
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkVBO);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkBuf.subarray(0, sCount * 8));
      gl.uniformMatrix4fv(U(progSpark, 'uProj'), false, proj);
      gl.uniformMatrix4fv(U(progSpark, 'uView'), false, view);
      gl.uniform1f(U(progSpark, 'uFocusDist'), focusDist);
      gl.uniform1f(U(progSpark, 'uDofRange'), dofRange);
      gl.uniform1f(U(progSpark, 'uCurveK'), MONITOR_CURVE_K);
      gl.drawArrays(gl.POINTS, 0, sCount);
    }

    gl.disable(gl.BLEND);
    gl.bindVertexArray(emptyVAO);

    // ──────────── PASS 2: 24-TAP f/1.4 OPTICAL BOKEH DOF (WITH RACK-FOCUS PULLS) ────────────
    gl.bindFramebuffer(gl.FRAMEBUFFER, dofFBO);
    gl.viewport(0, 0, w, h);
    gl.useProgram(progDof);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sceneColorTex);
    gl.uniform1i(U(progDof, 'uScene'), 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, sceneCocTex);
    gl.uniform1i(U(progDof, 'uCocTex'), 1);
    gl.uniform2f(U(progDof, 'uTexel'), 1 / w, 1 / h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // ──────────── PASS 2B: TIFFEN BLACK PRO-MIST 1/4 DELICATE THIN OPTICAL BLUR ("blur tipis-tipis") ────────────
    blurPingPong(dofTex, mistA, mistB, 1, 1.25, 1.25);
    blurPingPong(mistA.tex, mistA, mistB, 1, 2.15, 2.15);

    // ──────────── PASS 3: 3-OCTAVE CRISP OPTICAL HALATION ────────────
    gl.bindFramebuffer(gl.FRAMEBUFFER, glowTightA.fbo);
    gl.viewport(0, 0, glowTightA.w, glowTightA.h);
    gl.useProgram(progBloomExtract);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, dofTex);
    gl.uniform1i(U(progBloomExtract, 'uTex'), 0);
    gl.uniform1f(U(progBloomExtract, 'uThreshLow'), 0.46);
    gl.uniform1f(U(progBloomExtract, 'uThreshHigh'), 1.32);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    blurPingPong(glowTightA.tex, glowTightA, glowTightB, 2, 1.0, 1.0);
    blurPingPong(glowTightA.tex, glowMidA, glowMidB, 2, 1.5, 1.5);
    blurPingPong(glowMidA.tex, glowWideA, glowWideB, 3, 2.2, 2.2);

    // ──────────── PASS 4: PROGRESSIVE SILKY HORIZONTAL ANAMORPHIC CARET FLARE (TONED DOWN) ────────────
    gl.bindFramebuffer(gl.FRAMEBUFFER, anamA.fbo);
    gl.viewport(0, 0, anamA.w, anamA.h);
    gl.useProgram(progBloomExtract);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, dofTex);
    gl.uniform1i(U(progBloomExtract, 'uTex'), 0);
    gl.uniform1f(U(progBloomExtract, 'uThreshLow'), 0.92);
    gl.uniform1f(U(progBloomExtract, 'uThreshHigh'), 1.85);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    blurPingPong(anamA.tex, anamA, anamB, 1, 1.3, 0.20);
    blurPingPong(anamA.tex, anamA, anamB, 1, 2.4, 0.20);
    blurPingPong(anamA.tex, anamA, anamB, 1, 3.9, 0.20);
    blurPingPong(anamA.tex, anamA, anamB, 1, 5.8, 0.20);

    // ──────────── PASS 5: FINAL PURE-BLACK PRO-EDITOR COMPOSITE (v7) ────────────
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(progComposite);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, dofTex);
    gl.uniform1i(U(progComposite, 'uDof'), 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, mistA.tex);
    gl.uniform1i(U(progComposite, 'uMist'), 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, glowTightA.tex);
    gl.uniform1i(U(progComposite, 'uGlowTight'), 2);

    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, glowMidA.tex);
    gl.uniform1i(U(progComposite, 'uGlowMid'), 3);

    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, glowWideA.tex);
    gl.uniform1i(U(progComposite, 'uGlowWide'), 4);

    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D, anamA.tex);
    gl.uniform1i(U(progComposite, 'uAnamorphic'), 5);

    const mvX = lerp(simMotionVec[f0 * 2 + 0], simMotionVec[f1 * 2 + 0], frac);
    const mvY = lerp(simMotionVec[f0 * 2 + 1], simMotionVec[f1 * 2 + 1], frac);
    gl.uniform2f(U(progComposite, 'uMotionVec'), mvX, mvY);
    gl.uniform1f(U(progComposite, 'uTime'), t);
    gl.uniform1f(U(progComposite, 'uKick'), kick);
    gl.uniform1f(U(progComposite, 'uImpactPulse'), impactPulse);
    gl.uniform1f(U(progComposite, 'uErrorGlitch'), errorGlitch);

    const fadeIn = smoothstep(0.0, 0.30, t);
    const fadeOut = smoothstep(META.duration, META.duration - 1.35, t);
    gl.uniform1f(U(progComposite, 'uMasterFade'), fadeIn * fadeOut);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);

    return {
      finite: Number.isFinite(eye[0]) && Number.isFinite(focusDist),
      activeLine: activeLineIdx + 1,
    };
  }

  function resetState() {
    lastShellUpdateFrame = -1;
    for (const pl of parsedLines) {
      pl.settledCached = false;
      pl.lastWasActive = false;
      pl.lastYouHighlight = false;
    }
  }

  return {
    meta: META,
    renderAtTime,
    resetState,
  };
}
