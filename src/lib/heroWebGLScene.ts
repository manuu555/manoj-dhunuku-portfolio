import {
  ACESFilmicToneMapping,
  Box3,
  BufferGeometry,
  Color,
  DirectionalLight,
  FrontSide,
  Group,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createGpuParticleField, type GpuParticleField } from './gpuParticles3D';
import { createHeroCylinderRing, type HeroCylinderRing } from './heroCylinderScreens3D';
import { createSculptedHelmet } from './heroHelmetBuilder';
import { getSceneTier, type SceneTier } from './heroTier';

const ASSETS = '/assets/hero';

const readToken = (token: string, fallback: string): string => {
  if (typeof document === 'undefined') return fallback;
  const probe = document.createElement('span');
  probe.style.cssText = `position:absolute;visibility:hidden;color:var(${token}, ${fallback})`;
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved || fallback;
};

const PORTRAIT_ASPECT = 896 / 1055;
const HEAD_HEIGHT = 5.4;
const HEAD_WIDTH = HEAD_HEIGHT * PORTRAIT_ASPECT;
const HEAD_EXTEND = 0.03;
const DEG = Math.PI / 180;
const HELMET_WORN_OFFSET = new Vector3(0, 0.96, 0.48);
const STATIC_POSE = { x: 0.3, y: 0.1 };

export const CAMERA_FOV = 35;
export const CAMERA_Y = 0.1;

export const visibleWorldHeight = (cameraZ: number) =>
  2 * cameraZ * Math.tan((CAMERA_FOV * Math.PI) / 360);

export const fitSubjectToBox = (
  params: Pick<HeroSceneParams, 'subjectScale' | 'subjectY' | 'cameraZ'>,
  box: { top: number; height: number },
  canvasHeight: number,
): Pick<HeroSceneParams, 'subjectScale' | 'subjectY'> => {
  if (canvasHeight <= 0 || box.height <= 0) {
    return { subjectScale: params.subjectScale, subjectY: params.subjectY };
  }
  const ratio = box.height / canvasHeight;
  const world = visibleWorldHeight(params.cameraZ);
  const centreShift = canvasHeight / 2 - (box.top + box.height / 2);
  return {
    subjectScale: params.subjectScale * ratio,
    subjectY:
      CAMERA_Y +
      (params.subjectY - CAMERA_Y) * ratio +
      (centreShift * world) / canvasHeight,
  };
};

const OUTLINE_MAX_WAVES = 8;
const BACKDROP_Z = -3;
const REFERENCE_ASPECT = 1.778;
const PORT_WIDTH = 1440;
const MIN_FIT = 0.9;
const NARROW_STEP = 0.18;
const STEP_UNDER = 1280;

const AUTO_SWEEP_PATH = [
  { x: -0.78, y: -0.58 },
  { x: 0.72, y: -0.18 },
  { x: -0.66, y: 0.18 },
  { x: 0.74, y: 0.54 },
] as const;

const swing = (v: number, ampDeg: number, curve: number) => {
  const amp = ampDeg * DEG;
  if (curve < 1e-3) return amp * v;
  return (amp * Math.tanh(curve * v)) / Math.tanh(curve);
};

const revealTrailFunction = (
  name: string,
  trail: string,
  boundsMin: string,
  boundsMax: string,
  pace: string,
  warp: string,
  length: string,
  radius: string,
  samples: number,
) => /* glsl */ `
  float ${name}(vec2 ndc) {
    float gate = smoothstep(uGateStart, uGateStart + uGateWidth, ${pace});
    if (gate <= 0.0) return 0.0;

    vec2 bounded = vec2(ndc.x * uAspect, ndc.y);
    if (any(lessThan(bounded, ${boundsMin})) || any(greaterThan(bounded, ${boundsMax}))) {
      return 0.0;
    }

    vec2 point = bounded;
    if (${warp} > 0.001) {
      vec2 noiseUv = ndc * 0.5 + 0.5;
      float nx = texture2D(uNoiseTex, noiseUv * uWarpScale + vec2(uTime * 0.07, uTime * 0.05)).r;
      float ny = texture2D(uNoiseTex, noiseUv * uWarpScale * 1.4 - vec2(uTime * 0.06, uTime * 0.09)).r;
      point += (vec2(nx, ny) - 0.5) * ${warp} * 0.22;
    }

    float radius = ${radius} * mix(uIdleScale, 1.0, ${pace});
    float taper = uTaper * mix(uTaperIdle, uTaperFast, ${pace});
    float span = max(${length} * float(${samples} - 1), 1.0);
    float ceiling = uThreshold + uEdge;
    float trail = 0.0;
    for (int i = 0; i < ${samples} - 1; i++) {
      if (float(i) >= span) break;
      float weight = pow(1.0 - float(i) / span, taper);
      if (weight <= trail) break;

      vec2 a = vec2(${trail}[i].x * uAspect, ${trail}[i].y);
      vec2 b = vec2(${trail}[i + 1].x * uAspect, ${trail}[i + 1].y);
      float r = radius * weight;
      trail = max(trail, weight * smoothstep(r, r * 0.35, revealSegment(point, a, b)));
      if (trail >= ceiling) break;
    }

    return smoothstep(uThreshold - uEdge, uThreshold + uEdge, trail) * gate;
  }
`;

const buildRevealDeclarations = (samples: number) => /* glsl */ `
  uniform vec2 uTrail[${samples}];
  uniform vec2 uTrailMin;
  uniform vec2 uTrailMax;
  uniform float uPace;
  uniform vec2 uSweep[${samples}];
  uniform vec2 uSweepMin;
  uniform vec2 uSweepMax;
  uniform float uSweepPace;
  uniform float uSweepWarp;
  uniform float uSweepLength;
  uniform float uSweepRadius;
  uniform float uAspect;
  uniform float uRadius;
  uniform float uIdleScale;
  uniform float uTaper;
  uniform float uTaperIdle;
  uniform float uTaperFast;
  uniform float uLength;
  uniform float uGateStart;
  uniform float uGateWidth;
  uniform float uWarpScale;
  uniform float uTime;
  uniform float uEdge;
  uniform float uThreshold;
  uniform float uWarp;
  uniform float uRevealMix;
  uniform sampler2D uNoiseTex;

  float revealSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h);
  }

  ${revealTrailFunction('revealCursorTrail', 'uTrail', 'uTrailMin', 'uTrailMax', 'uPace', 'uWarp', 'uLength', 'uRadius', samples)}
  ${revealTrailFunction('revealSweepTrail', 'uSweep', 'uSweepMin', 'uSweepMax', 'uSweepPace', 'uSweepWarp', 'uSweepLength', 'uSweepRadius', samples)}

  float revealTrail(vec2 ndc) {
    float cursor = revealCursorTrail(ndc);
    if (cursor >= 1.0) return 1.0;
    return max(cursor, revealSweepTrail(ndc));
  }
`;

export interface HeroSceneParams {
  cameraZ: number;
  subjectScale: number;
  subjectX: number;
  subjectY: number;
  riseDistance: number;
  riseDuration: number;
  subjectParallax: number;
  headScale: number;
  headY: number;
  headParallax: number;
  headRelight: number;
  helmetScale: number;
  helmetX: number;
  helmetY: number;
  helmetZ: number;
  helmetFollow: number;
  helmetAmpX: number;
  helmetCurveX: number;
  helmetAmpY: number;
  helmetCurveY: number;
  helmetBrightness: number;
  trailRadius: number;
  trailIdleScale: number;
  trailTaper: number;
  trailTaperIdle: number;
  trailTaperFast: number;
  trailLength: number;
  revealThreshold: number;
  revealEdge: number;
  revealWarp: number;
  revealWarpScale: number;
  revealSpeed: number;
  pointerLerp: number;
  pacePeak: number;
  paceAttack: number;
  paceRelease: number;
  paceThreshold: number;
  paceRamp: number;
  outlinePeriod: number;
  sweepWarp: number;
  sweepLength: number;
  sweepRadius: number;
  outlineStagger: number;
  outlineOpacity: number;
  outlineWidth: number;
  outlineBase: number;
  outlineLightness: number;
  bgLineScale: number;
  bgLineCount: number;
  bgLineThickness: number;
  bgLineOpacity: number;
  bgWaveAmount: number;
  bgWaveSpeed: number;
  bgRevealLightness: number;
  bgRevealLightnessAlt: number;
  bgRevealOpacity: number;
  introDuration: number;
  burnStart: number;
  burnSoftness: number;
  burnGlow: number;
  autoSweepAmount: number;
  autoSweepPeriod: number;
  autoSweepStroke: number;
  autoSweepHold: number;
}

export const DEFAULT_PARAMS: HeroSceneParams = {
  cameraZ: 6.5,
  subjectScale: 0.84,
  subjectX: 0,
  subjectY: -0.32,
  subjectParallax: 0.02,
  riseDistance: 240,
  riseDuration: 1.65,
  headScale: 0.8,
  headY: 0.58,
  headParallax: 0.005,
  headRelight: 0.34,
  helmetScale: 1.0,
  helmetX: 0,
  helmetY: 0,
  helmetZ: 0,
  helmetFollow: 0.012,
  helmetAmpX: 2.8,
  helmetCurveX: 0,
  helmetAmpY: 2.4,
  helmetCurveY: 0,
  helmetBrightness: 1.15,
  trailRadius: 0.46,
  trailIdleScale: 0.28,
  trailTaper: 1.9,
  trailTaperIdle: 1.6,
  trailTaperFast: 1.25,
  trailLength: 0.64,
  revealThreshold: 0.08,
  revealEdge: 0.005,
  revealWarp: 1.29,
  revealWarpScale: 2.9,
  revealSpeed: 1.25,
  pointerLerp: 0.17,
  pacePeak: 0.024,
  paceAttack: 0.11,
  paceRelease: 0.19,
  paceThreshold: 0.038,
  paceRamp: 0.14,
  outlinePeriod: 3.1,
  sweepWarp: 0.86,
  sweepLength: 0.67,
  sweepRadius: 0.33,
  outlineStagger: 1.2,
  outlineOpacity: 0.08,
  outlineWidth: 0.15,
  outlineBase: 0,
  outlineLightness: 0.56,
  bgLineScale: 3.4,
  bgLineCount: 2.0,
  bgLineThickness: 1.1,
  bgLineOpacity: 0.0,
  bgWaveAmount: 0.25,
  bgWaveSpeed: 1.1,
  bgRevealLightness: 0.02,
  bgRevealLightnessAlt: 0.015,
  bgRevealOpacity: 0.2,
  introDuration: 4,
  burnStart: 0.14,
  burnSoftness: 0.02,
  burnGlow: 4,
  autoSweepAmount: 0,
  autoSweepPeriod: 5,
  autoSweepStroke: 0.45,
  autoSweepHold: 0,
};

const outlineVertex = /* glsl */ `
  varying float vHeight;
  uniform float uMinY;
  uniform float uRangeY;
  void main() {
    vHeight = (position.y - uMinY) / max(uRangeY, 0.0001);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const outlineFragment = /* glsl */ `
  varying float vHeight;
  uniform float uTime;
  uniform float uPeriod;
  uniform float uStagger;
  uniform float uOpacity;
  uniform float uBase;
  uniform float uWidth;
  uniform float uLightness;
  uniform float uRevealMix;
  uniform vec3 uColor;

  void main() {
    float width = max(uWidth, 0.0001);
    float period = max(uPeriod, 0.0001);
    float stagger = max(uStagger, 0.0001);

    float start = 1.0 + width * 3.0;
    float travel = 1.0 + width * 6.0;

    float wave = 0.0;
    for (int i = 0; i < ${OUTLINE_MAX_WAVES}; i++) {
      float age = mod(uTime, stagger) + float(i) * stagger;
      if (age > period) break;
      float centre = start - (age / period) * travel;
      float d = (vHeight - centre) / width;
      wave = max(wave, exp(-d * d));
    }

    vec3 stroke = mix(uColor, vec3(1.0), uLightness);
    gl_FragColor = vec4(stroke, (uBase + wave * uOpacity) * uRevealMix);
  }
`;

const backdropVertex = /* glsl */ `
  varying vec4 vBackdropClip;
  void main() {
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vBackdropClip = clip;
    gl_Position = clip;
  }
`;

const buildBackdropFragment = (samples: number) => /* glsl */ `
  varying vec4 vBackdropClip;
  uniform vec3 uBackground;
  uniform vec3 uLineColor;
  uniform vec3 uRevealColor;
  uniform vec3 uRevealColorAlt;
  uniform float uLineScale;
  uniform float uLineCount;
  uniform float uLineThickness;
  uniform float uLineOpacity;
  uniform float uWaveAmount;
  uniform float uWaveSpeed;
  uniform float uRevealOpacity;
  ${buildRevealDeclarations(samples)}

  float backdropField(vec2 p, float t) {
    float f = sin(p.x * 1.00 + t * 0.60) * 0.50;
    f += sin(p.y * 0.85 - t * 0.45) * 0.45;
    f += sin((p.x + p.y) * 0.65 + t * 0.35) * 0.35;
    f += sin((p.x - p.y) * 0.95 - t * 0.55) * 0.25;
    return f * 0.5 + 0.5;
  }

  void main() {
    vec2 ndc = vBackdropClip.xy / vBackdropClip.w;
    vec2 p = vec2(ndc.x * uAspect, ndc.y) * uLineScale;

    float t = uTime * uWaveSpeed;
    vec2 q = p;
    q.x += sin(p.y * 0.8 + t * 0.7) * uWaveAmount;
    q.y += cos(p.x * 0.7 - t * 0.6) * uWaveAmount;

    float scaled = backdropField(q, t) * uLineCount;
    float w = max(fwidth(scaled) * uLineThickness, 1e-5);
    float line = 1.0 - smoothstep(0.0, w, abs(fract(scaled) - 0.5));

    float parity = mod(floor(scaled + 0.5), 2.0);
    vec3 revealShade = mix(uRevealColor, uRevealColorAlt, parity);

    float trailAmount = (uRevealOpacity > 0.001)
      ? revealTrail(ndc) * uRevealMix * uRevealOpacity
      : 0.0;

    float contourAlpha = line * uLineOpacity * uRevealMix * 0.24;
    float mistAlpha = trailAmount * 0.22;
    float totalAlpha = clamp(contourAlpha + mistAlpha, 0.0, 0.36);

    vec3 color = mix(uLineColor, revealShade, clamp(trailAmount, 0.0, 1.0));

    gl_FragColor = vec4(color, totalAlpha);
    #include <colorspace_fragment>
  }
`;

const headVertex = /* glsl */ `
  uniform float uExtend;
  varying vec2 vUv;
  void main() {
    vUv = vec2(uv.x, 1.0 - (1.0 - uv.y) * (1.0 + uExtend));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const headFragment = /* glsl */ `
  uniform sampler2D uDiffuse;
  uniform sampler2D uDepth;
  uniform sampler2D uAlpha;
  uniform sampler2D uNormal;
  uniform vec2 uParallax;
  uniform float uReveal;
  uniform float uDepthScale;
  uniform float uRelight;
  varying vec2 vUv;
  void main() {
    float depth = texture2D(uDepth, vUv).r;
    vec2 offset = uParallax * (depth - 0.5) * uDepthScale;
    vec2 uv = vUv + offset;
    vec4 color = texture2D(uDiffuse, uv);
    float rawAlpha = texture2D(uAlpha, uv).r;
    float alpha = smoothstep(0.16, 0.90, rawAlpha);

    vec3 normal = normalize(texture2D(uNormal, uv).rgb * 2.0 - 1.0);
    vec3 lightDir = normalize(vec3(uParallax * 1.6, 1.0));
    float lambert = clamp(dot(normal, lightDir) - 0.68, -0.16, 0.34);

    // 4-step height-field self-shadowing across hair & clothing relief
    float shadowAcc = 0.0;
    vec2 rayStep = lightDir.xy * 0.004;
    for (int i = 1; i <= 4; i++) {
      float sampleD = texture2D(uDepth, uv + rayStep * float(i)).r;
      shadowAcc += max(0.0, sampleD - depth - float(i) * 0.015);
    }
    float selfShadow = mix(1.0, 0.92, clamp(shadowAcc * 2.2, 0.0, 1.0));

    vec3 lit = color.rgb * (1.03 + lambert * uRelight) * selfShadow;

    // Subtle filmic split-tone color grade (cool shadows, crisp natural skin tones)
    float luma = dot(lit, vec3(0.2126, 0.7152, 0.0722));
    lit = mix(lit * vec3(0.96, 0.98, 1.03), lit, smoothstep(0.08, 0.52, luma));

    // Subtle dark-ground edge decontamination strictly on partial outer boundary pixels
    if (rawAlpha < 0.85) {
      lit *= mix(0.68, 1.0, smoothstep(0.16, 0.85, rawAlpha));
    }

    gl_FragColor = vec4(clamp(lit, 0.0, 1.0), alpha * uReveal);
    #include <colorspace_fragment>
  }
`;

interface RevealUniforms {
  uTrail: { value: Vector2[] };
  uTrailMin: { value: Vector2 };
  uTrailMax: { value: Vector2 };
  uSweep: { value: Vector2[] };
  uSweepMin: { value: Vector2 };
  uSweepMax: { value: Vector2 };
  uSweepPace: { value: number };
  uSweepWarp: { value: number };
  uSweepLength: { value: number };
  uSweepRadius: { value: number };
  uAspect: { value: number };
  uRadius: { value: number };
  uIdleScale: { value: number };
  uTaper: { value: number };
  uTaperIdle: { value: number };
  uTaperFast: { value: number };
  uLength: { value: number };
  uPace: { value: number };
  uGateStart: { value: number };
  uGateWidth: { value: number };
  uWarpScale: { value: number };
  uTime: { value: number };
  uThreshold: { value: number };
  uEdge: { value: number };
  uWarp: { value: number };
  uRevealMix: { value: number };
  uNoiseTex: { value: Texture };
  uIntro: { value: number };
  uBurnStart: { value: number };
  uBurnSoft: { value: number };
  uBurnGlow: { value: number };
  uBurnColor: { value: Color };
}

function buildProceduralEnvironmentScene(): Scene {
  const envScene = new Scene();
  envScene.background = new Color('#0a0b0e');

  const panels: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
    color: string;
  }> = [
    { pos: [-5, 4, 4], rot: [0.4, 0.6, 0], scale: [6, 3, 1], color: '#f6f7fa' },
    { pos: [5, 2, 2], rot: [0, -0.9, 0], scale: [5, 3, 1], color: '#02d2e3' },
    { pos: [0, 6, -2], rot: [Math.PI / 2, 0, 0], scale: [8, 4, 1], color: '#d8e4f0' },
    { pos: [-2, -4, 3], rot: [-0.8, 0.2, 0], scale: [8, 2, 1], color: '#22b8cf' },
  ];

  for (const cfg of panels) {
    const m = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ color: cfg.color, toneMapped: false }),
    );
    m.position.set(...cfg.pos);
    m.rotation.set(...cfg.rot);
    m.scale.set(...cfg.scale);
    envScene.add(m);
  }
  return envScene;
}

export class HeroWebGLScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 50);
  private headMaterial: ShaderMaterial | null = null;
  private headMesh: Mesh | null = null;
  private shellMaterial: MeshStandardMaterial | null = null;
  private helmetTextures: Texture[] = [];
  private revealUniforms: RevealUniforms | null = null;
  private outlineMaterial: ShaderMaterial | null = null;
  private outlineMesh: Mesh | null = null;
  private readonly samples: number;
  private readonly trail: Vector2[];
  private helmetGroup = new Group();
  private helmetPivot = new Group();
  private orbitalRig = new Group();
  private subjectGroup = new Group();
  private backdropMesh: Mesh | null = null;
  private backdropMaterial: ShaderMaterial | null = null;
  private shadowCatcherMesh: Mesh | null = null;
  private gpuParticles: GpuParticleField | null = null;
  private cylinderRing: HeroCylinderRing | null = null;
  private keyLight: DirectionalLight | null = null;
  private params: HeroSceneParams = { ...DEFAULT_PARAMS };
  private pointer = { x: 0, y: 0 };
  private smoothed = { x: 0, y: 0 };
  private lastSmoothed = { x: 0, y: 0 };
  private pointerSeen = false;
  private tilt = 0;
  private yaw = 0;
  private pace = 0;
  private readyAt: number | null = null;
  private pendingReplay = false;
  private pendingBurnReplay = false;
  private intro = 0;
  private viewportHeight = 1;
  private viewportWidth = 1;
  private riseStarted = false;
  private riseAt: number | null = null;
  private sweepPointer: { x: number; y: number } = { x: AUTO_SWEEP_PATH[0].x, y: AUTO_SWEEP_PATH[0].y };
  private sweepSmoothed: { x: number; y: number } = { ...this.sweepPointer };
  private sweepLast: { x: number; y: number } = { ...this.sweepPointer };
  private sweepPace = 0;
  private sweepCycle = 0;
  private readonly sweepTrail: Vector2[];
  private aspect = 1;
  private reveal = 0;
  private settled = false;
  private disposed = false;
  private startTime: number | null = null;
  private lastTime = 0;

  private _tier: SceneTier;
  get tier(): SceneTier {
    return this._tier;
  }

  ready = false;
  onReady: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this._tier = getSceneTier();
    this.samples = this._tier.trailSamples;
    this.trail = Array.from(
      { length: this.samples },
      () => new Vector2(STATIC_POSE.x, -STATIC_POSE.y),
    );
    this.sweepTrail = Array.from(
      { length: this.samples },
      () => new Vector2(AUTO_SWEEP_PATH[0].x, -AUTO_SWEEP_PATH[0].y),
    );

    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: this._tier.antialias,
      stencil: false,
      powerPreference: this._tier.mobile ? 'default' : 'high-performance',
    });

    const bgColor = new Color(readToken('--hero-sky-top', '#050a16'));
    this.renderer.setClearColor(bgColor, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this._tier.maxDpr));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    const key = new DirectionalLight(0xf6f7fa, 1.85);
    key.position.set(2.4, 3.2, 4.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -2.8;
    key.shadow.camera.right = 2.8;
    key.shadow.camera.top = 2.8;
    key.shadow.camera.bottom = -2.8;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 14;
    key.shadow.normalBias = 0.02;
    key.shadow.bias = -0.0001;
    this.keyLight = key;
    this.scene.add(key);

    const rim = new DirectionalLight(0x84afe5, 1.15);
    rim.position.set(-3.4, 1.2, 2.2);
    this.scene.add(rim);

    // Subtle shadow catcher plane receiving real GPU helmet shadow without darkening backdrop
    const catcher = new Mesh(
      new PlaneGeometry(12, 10),
      new ShadowMaterial({ opacity: 0.24 }),
    );
    catcher.position.set(0, 0.1, -0.8);
    catcher.receiveShadow = true;
    this.shadowCatcherMesh = catcher;
    this.scene.add(catcher);

    // 100% GPU shader-driven atmospheric micro-particles
    this.gpuParticles = createGpuParticleField({
      count: this._tier.mobile ? 120 : 280,
      bounds: [10.5, 6.2, 3.2],
      pointSize: 15,
      colorA: 0x84afe5,
      colorB: 0xf6f7fa,
      intensity: 0.8,
    });
    this.gpuParticles.points.position.z = -1.1;
    this.gpuParticles.points.renderOrder = 0;
    this.scene.add(this.gpuParticles.points);

    // 3D curved horizontal showcase ring rotating calmly behind the portrait
    this.cylinderRing = createHeroCylinderRing(4.5, 1.62);
    this.scene.add(this.cylinderRing.group);

    if (!this._tier.pointerEnabled) this.parkPointer();

    this.camera.position.set(0, CAMERA_Y, 6.5);
    this.helmetGroup.add(this.helmetPivot);
    this.subjectGroup.add(this.helmetGroup);
    this.subjectGroup.add(this.orbitalRig);
    this.scene.add(this.subjectGroup);

    void this.load();
  }

  retune(): SceneTier {
    const fresh = getSceneTier();
    const previous = this._tier;
    const tier: SceneTier = {
      ...fresh,
      antialias: previous.antialias,
      trailSamples: previous.trailSamples,
    };
    this._tier = tier;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, tier.maxDpr));
    if (this.outlineMesh) this.outlineMesh.visible = tier.outline;

    if (!tier.pointerEnabled) this.parkPointer();
    else if (!previous.pointerEnabled) this.pointerSeen = false;

    if (!tier.freeze) this.settled = false;
    return tier;
  }

  private parkPointer() {
    this.pointer = { ...STATIC_POSE };
    this.smoothed = { ...STATIC_POSE };
    this.lastSmoothed = { ...STATIC_POSE };
    this.tilt = this.pitchFor(STATIC_POSE.y);
    this.yaw = this.yawFor(STATIC_POSE.x);
    this.pointerSeen = false;
  }

  beginRise() {
    this.riseStarted = true;
  }

  replayEntrance() {
    if (!this.ready || this.disposed || this._tier.freeze) return;
    this.settled = false;
    this.pendingReplay = true;
  }

  replayBurn() {
    if (!this.ready || this.disposed) return;
    this.settled = false;
    this.pendingBurnReplay = true;
  }

  setPointer(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;

    if (!this.pointerSeen) {
      this.pointerSeen = true;
      this.smoothed.x = x;
      this.smoothed.y = y;
      this.lastSmoothed.x = x;
      this.lastSmoothed.y = y;
      this.tilt = this.pitchFor(y);
      this.yaw = this.yawFor(x);
    }
  }

  private pitchFor(y: number) {
    return swing(y, this.params.helmetAmpX, this.params.helmetCurveX);
  }

  private yawFor(x: number) {
    return swing(x, this.params.helmetAmpY, this.params.helmetCurveY);
  }

  setParams(partial: Partial<HeroSceneParams>) {
    Object.assign(this.params, partial);
    this.settled = false;
  }

  resize(width: number, height: number) {
    this.renderer.setSize(width, height, false);
    this.viewportHeight = Math.max(height, 1);
    this.viewportWidth = Math.max(width, 1);
    this.aspect = width / height;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    if (this.revealUniforms) this.revealUniforms.uAspect.value = this.aspect;
  }

  update(time: number) {
    if (this.disposed || this.settled) return;
    if (this.startTime === null) {
      this.startTime = time;
      this.lastTime = 0;
    }
    const p = this.params;
    const t = (time - this.startTime) / 1000;
    const dt = Math.min(0.05, Math.max(0.002, t - this.lastTime));
    this.lastTime = t;
    const ptrAlpha = 1 - Math.exp(-Math.max(6, p.pointerLerp * 68) * dt);

    if (this.pendingReplay) {
      this.pendingReplay = false;
      this.pendingBurnReplay = false;
      this.riseStarted = true;
      this.riseAt = t;
      this.readyAt = t;
      this.intro = 0;
    } else if (this.pendingBurnReplay) {
      this.pendingBurnReplay = false;
      this.readyAt = t;
      this.intro = 0;
    }

    if (this._tier.freeze && this.reveal > 0.995 && this.intro >= 1) {
      this.settled = true;
    }

    const autoEnabled = p.autoSweepAmount > 0 && !this._tier.freeze && this.intro >= 1;
    if (autoEnabled) {
      const cycle = t % Math.max(p.autoSweepPeriod, 0.001);
      if (cycle < this.sweepCycle) this.resetSweep();
      this.sweepCycle = cycle;

      const legs = AUTO_SWEEP_PATH.length - 1;
      const stroke = Math.max(p.autoSweepStroke, 0.05);
      const slot = stroke + Math.max(p.autoSweepHold, 0);
      const leg = Math.floor(cycle / slot);

      if (leg < legs) {
        const local = Math.min(1, (cycle - leg * slot) / stroke);
        const eased = 1 - (1 - local) * (1 - local);
        const from = AUTO_SWEEP_PATH[leg];
        const to = AUTO_SWEEP_PATH[leg + 1];
        this.sweepPointer.x = (from.x + (to.x - from.x) * eased) * p.autoSweepAmount;
        this.sweepPointer.y = (from.y + (to.y - from.y) * eased) * p.autoSweepAmount;
      }
    }

    this.sweepSmoothed.x += (this.sweepPointer.x - this.sweepSmoothed.x) * ptrAlpha;
    this.sweepSmoothed.y += (this.sweepPointer.y - this.sweepSmoothed.y) * ptrAlpha;

    const sweepStep = Math.hypot(
      this.sweepSmoothed.x - this.sweepLast.x,
      this.sweepSmoothed.y - this.sweepLast.y,
    );
    const sweepTarget = autoEnabled ? Math.min(1, sweepStep / Math.max(p.pacePeak, 1e-5)) : 0;
    const sweepRate = 1 - Math.exp(-(sweepTarget > this.sweepPace ? p.paceAttack : p.paceRelease) * 60 * dt);
    this.sweepPace += (sweepTarget - this.sweepPace) * sweepRate;
    this.sweepLast.x = this.sweepSmoothed.x;
    this.sweepLast.y = this.sweepSmoothed.y;

    const oldestSweep = this.sweepTrail.pop();
    if (oldestSweep) {
      oldestSweep.set(this.sweepSmoothed.x, -this.sweepSmoothed.y);
      this.sweepTrail.unshift(oldestSweep);
    }

    this.smoothed.x += (this.pointer.x - this.smoothed.x) * ptrAlpha;
    this.smoothed.y += (this.pointer.y - this.smoothed.y) * ptrAlpha;

    if (this.ready) {
      if (this.readyAt === null) this.readyAt = t;
      this.intro = Math.min(1, (t - this.readyAt) / Math.max(p.introDuration, 0.001));
      if (this._tier.freeze) this.intro = 1;
    }

    this.camera.position.z = p.cameraZ;

    this.subjectGroup.scale.setScalar(p.subjectScale * this.narrowFit());
    this.subjectGroup.position.x =
      p.subjectX +
      (this.viewportWidth < STEP_UNDER && this.aspect >= 1.2 ? NARROW_STEP : 0) +
      this.smoothed.x * p.subjectParallax;
    this.subjectGroup.position.y =
      p.subjectY - this.smoothed.y * p.subjectParallax - this.riseOffset(t, p);

    if (this.headMaterial) {
      this.headMaterial.uniforms.uParallax.value.set(this.smoothed.x, -this.smoothed.y);
      this.headMaterial.uniforms.uReveal.value = this.reveal;
      this.headMaterial.uniforms.uDepthScale.value = p.headParallax;
      this.headMaterial.uniforms.uRelight.value = p.headRelight;
    }
    if (this.headMesh) {
      this.headMesh.scale.setScalar(p.headScale);
      this.headMesh.position.y =
        -0.55 + p.headY - (HEAD_HEIGHT * HEAD_EXTEND * p.headScale) / 2;
    }

    this.tilt += (this.pitchFor(this.smoothed.y) - this.tilt) * ptrAlpha;
    this.yaw += (this.yawFor(this.smoothed.x) - this.yaw) * ptrAlpha;
    this.helmetPivot.rotation.x = this.tilt;
    this.helmetPivot.rotation.y = this.yaw;
    this.orbitalRig.rotation.y = t * 0.22 + this.smoothed.x * 0.35;
    this.orbitalRig.rotation.x = -this.smoothed.y * 0.28 + Math.sin(t * 0.45) * 0.08;
    this.helmetGroup.position.x = p.helmetX + this.smoothed.x * p.helmetFollow;
    this.helmetGroup.position.y = p.helmetY - this.smoothed.y * p.helmetFollow * 0.8;
    this.helmetGroup.position.z = p.helmetZ;
    this.helmetGroup.scale.setScalar(p.helmetScale);
    if (this.keyLight) {
      this.keyLight.position.x = 2.4 + this.smoothed.x * 1.4;
      this.keyLight.position.y = 3.2 - this.smoothed.y * 1.1;
    }
    this.gpuParticles?.update(t, this.smoothed.x, this.smoothed.y);
    if (this.cylinderRing) {
      const compactAspect = this.aspect < 1.05;
      const ringScale = compactAspect
        ? Math.max(0.56, Math.min(0.95, 0.42 + this.aspect * 0.56))
        : 1.0;
      const portraitScaleRatio = this.subjectGroup.scale.y / DEFAULT_PARAMS.subjectScale;
      this.cylinderRing.group.scale.setScalar(ringScale);
      this.cylinderRing.group.position.set(
        0,
        (this.params.subjectY - DEFAULT_PARAMS.subjectY) +
          (compactAspect ? 0.14 : 0) +
          (portraitScaleRatio - 1) * 0.35,
        compactAspect ? -0.35 : 0,
      );
      const mobileDim = this.aspect < 0.85 ? 0.92 : 1.0;
      this.cylinderRing.update(t, this.smoothed.x, this.smoothed.y, this.reveal * mobileDim);
    }

    const step = Math.hypot(
      this.smoothed.x - this.lastSmoothed.x,
      this.smoothed.y - this.lastSmoothed.y,
    );
    if (this._tier.pointerEnabled) {
      const target = Math.min(1, step / Math.max(p.pacePeak, 1e-5));
      const paceRate = 1 - Math.exp(-(target > this.pace ? p.paceAttack : p.paceRelease) * 60 * dt);
      this.pace += (target - this.pace) * paceRate;
    } else if (!autoEnabled && this.intro >= 1 && this._tier.reveal) {
      this.pace = 1;
    }
    this.lastSmoothed.x = this.smoothed.x;
    this.lastSmoothed.y = this.smoothed.y;

    const oldest = this.trail.pop();
    if (oldest) {
      oldest.set(this.smoothed.x, -this.smoothed.y);
      this.trail.unshift(oldest);
    }

    if (this.revealUniforms) {
      this.revealUniforms.uAspect.value = this.aspect;
      this.revealUniforms.uRadius.value = p.trailRadius;
      this.revealUniforms.uIdleScale.value = p.trailIdleScale;
      this.revealUniforms.uTaper.value = p.trailTaper;
      this.revealUniforms.uTaperIdle.value = p.trailTaperIdle;
      this.revealUniforms.uTaperFast.value = p.trailTaperFast;
      this.revealUniforms.uLength.value = p.trailLength;
      this.revealUniforms.uPace.value = this.pace;
      this.revealUniforms.uGateStart.value = p.paceThreshold;
      this.revealUniforms.uGateWidth.value = p.paceRamp;
      this.revealUniforms.uWarpScale.value = p.revealWarpScale;
      this.revealUniforms.uTime.value = t * p.revealSpeed;
      this.revealUniforms.uRevealMix.value = this.reveal;
      this.revealUniforms.uThreshold.value = p.revealThreshold;
      this.revealUniforms.uEdge.value = p.revealEdge;
      this.revealUniforms.uWarp.value = p.revealWarp;
      this.revealUniforms.uIntro.value = this.intro;
      this.revealUniforms.uBurnStart.value = p.burnStart;
      this.revealUniforms.uBurnSoft.value = p.burnSoftness;
      this.revealUniforms.uBurnGlow.value = p.burnGlow;

      this.revealUniforms.uSweepPace.value = this.sweepPace;
      this.revealUniforms.uSweepWarp.value = p.sweepWarp;
      this.revealUniforms.uSweepLength.value = p.sweepLength;
      this.revealUniforms.uSweepRadius.value = p.sweepRadius;

      this.writeTrailBounds(
        this.trail,
        p.trailLength,
        p.revealWarp,
        p.trailRadius,
        this.revealUniforms.uTrailMin.value,
        this.revealUniforms.uTrailMax.value,
      );
      this.writeTrailBounds(
        this.sweepTrail,
        p.sweepLength,
        p.sweepWarp,
        p.sweepRadius,
        this.revealUniforms.uSweepMin.value,
        this.revealUniforms.uSweepMax.value,
      );
    }

    if (this.backdropMesh && this.backdropMaterial) {
      const distance = this.camera.position.z - BACKDROP_Z;
      const height = 2 * distance * Math.tan((this.camera.fov * Math.PI) / 360) * 1.06;
      this.backdropMesh.scale.set(height * this.aspect, height, 1);

      const bg = this.backdropMaterial.uniforms;
      bg.uLineScale.value = p.bgLineScale;
      bg.uLineCount.value = p.bgLineCount;
      bg.uLineThickness.value = p.bgLineThickness;
      bg.uLineOpacity.value = p.bgLineOpacity;
      bg.uWaveAmount.value = p.bgWaveAmount;
      bg.uWaveSpeed.value = p.bgWaveSpeed;
      bg.uRevealOpacity.value = p.bgRevealOpacity;
      (bg.uRevealColor.value as Color).setScalar(p.bgRevealLightness);
      (bg.uRevealColorAlt.value as Color).setScalar(p.bgRevealLightnessAlt);
    }

    if (this.outlineMaterial) {
      const outline = this.outlineMaterial.uniforms;
      outline.uTime.value = t;
      outline.uPeriod.value = p.outlinePeriod;
      outline.uStagger.value = p.outlineStagger;
      outline.uOpacity.value = p.outlineOpacity;
      outline.uWidth.value = p.outlineWidth;
      outline.uLightness.value = p.outlineLightness;
      outline.uBase.value = p.outlineBase;
      outline.uRevealMix.value = this.reveal * this.burnProgress(p);
    }

    this.shellMaterial?.color.setScalar(p.helmetBrightness);

    this.renderer.render(this.scene, this.camera);
  }

  private riseOffset(t: number, p: HeroSceneParams): number {
    if (this._tier.freeze || p.riseDistance === 0) return 0;

    let remaining = 1;
    if (this.riseStarted) {
      if (this.riseAt === null) this.riseAt = t;
      const u = Math.min(1, (t - this.riseAt) / Math.max(p.riseDuration, 0.001));
      remaining = 1 - (1 - (1 - u) * (1 - u));
    }
    if (remaining <= 0) return 0;

    const visible = 2 * p.cameraZ * Math.tan((this.camera.fov * Math.PI) / 360);
    return remaining * p.riseDistance * (visible / this.viewportHeight);
  }

  private burnProgress(p: HeroSceneParams): number {
    const span = Math.max(1 - p.burnStart, 1e-4);
    const x = Math.min(1, Math.max(0, (this.intro - p.burnStart) / span));
    return x * x * (3 - 2 * x);
  }

  private resetSweep() {
    const start = AUTO_SWEEP_PATH[0];
    const amount = this.params.autoSweepAmount;
    const x = start.x * amount;
    const y = start.y * amount;
    this.sweepPointer.x = x;
    this.sweepPointer.y = y;
    this.sweepSmoothed.x = x;
    this.sweepSmoothed.y = y;
    this.sweepLast.x = x;
    this.sweepLast.y = y;
    this.sweepPace = 0;
    for (const sample of this.sweepTrail) sample.set(x, -y);
  }

  private narrowFit() {
    if (this.viewportWidth >= PORT_WIDTH) return 1;
    if (this.aspect < 1.2) return 1;
    return Math.max(MIN_FIT, Math.min(1, this.aspect / REFERENCE_ASPECT));
  }

  private writeTrailBounds(
    trail: Vector2[],
    length: number,
    warp: number,
    radius: number,
    min: Vector2,
    max: Vector2,
  ) {
    const active = Math.min(trail.length, Math.ceil(length * (this.samples - 1)) + 1);
    const margin = radius + warp * 0.22 + 0.05;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < active; i++) {
      const sample = trail[i];
      const x = sample.x * this.aspect;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (sample.y < minY) minY = sample.y;
      if (sample.y > maxY) maxY = sample.y;
    }
    min.set(minX - margin, minY - margin);
    max.set(maxX + margin, maxY + margin);
  }

  dispose() {
    this.disposed = true;
    this.cylinderRing?.dispose();
    this.gpuParticles?.dispose();
    if (this.shadowCatcherMesh) {
      this.shadowCatcherMesh.geometry.dispose();
      (this.shadowCatcherMesh.material as ShadowMaterial).dispose();
    }
    this.scene.traverse((object) => {
      const mesh = object as Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const material of materials) {
        if (!material) continue;
        for (const value of Object.values(material)) {
          if (value instanceof Texture) value.dispose();
        }
        material.dispose();
      }
    });
    this.renderer.dispose();
  }

  private async load() {
    const textureLoader = new TextureLoader();
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy() || 1);
    const loadTexture = (file: string, srgb = false) =>
      new Promise<Texture>((resolve, reject) => {
        textureLoader.load(
          `${ASSETS}/${file}`,
          (texture) => {
            if (srgb) texture.colorSpace = SRGBColorSpace;
            texture.minFilter = LinearMipmapLinearFilter;
            texture.anisotropy = maxAniso;
            texture.generateMipmaps = true;
            resolve(texture);
          },
          undefined,
          reject,
        );
      });

    const [headMaps, noise] = await Promise.all([
      Promise.all([
        loadTexture('person-diffuse.jpg', true),
        loadTexture('person-depth.png'),
        loadTexture('person-alpha.png'),
        loadTexture('person-normal.png'),
      ]),
      loadTexture('noise.png'),
    ]);
    if (this.disposed) return;

    const envScene = buildProceduralEnvironmentScene();
    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    envScene.traverse((obj) => {
      const m = obj as Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material && !Array.isArray(m.material)) m.material.dispose();
    });
    pmrem.dispose();

    const helmetRoot = createSculptedHelmet();

    this.buildHead(headMaps[0], headMaps[1], headMaps[2], headMaps[3]);
    this.buildHelmet(helmetRoot, noise);
    this.buildBackdrop(noise);

    this.reveal = 1;

    for (const texture of [...headMaps, noise, ...this.helmetTextures]) {
      this.renderer.initTexture(texture);
    }
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.disposed) return;
    this.renderer.render(this.scene, this.camera);

    this.ready = true;
    this.onReady?.();
  }

  private buildHead(diffuse: Texture, depth: Texture, alpha: Texture, normal: Texture) {
    this.headMaterial = new ShaderMaterial({
      vertexShader: headVertex,
      fragmentShader: headFragment,
      uniforms: {
        uDiffuse: { value: diffuse },
        uDepth: { value: depth },
        uAlpha: { value: alpha },
        uNormal: { value: normal },
        uParallax: { value: new Vector2() },
        uReveal: { value: 0 },
        uDepthScale: { value: DEFAULT_PARAMS.headParallax },
        uRelight: { value: DEFAULT_PARAMS.headRelight },
        uExtend: { value: HEAD_EXTEND },
      },
      transparent: true,
      depthWrite: false,
    });
    const geometry = new PlaneGeometry(
      HEAD_WIDTH,
      HEAD_HEIGHT * (1 + HEAD_EXTEND),
    );
    const head = new Mesh(geometry, this.headMaterial);
    head.position.set(0, -0.55, 0);
    head.renderOrder = 1;
    this.headMesh = head;
    this.subjectGroup.add(head);
  }

  private buildHelmet(root: Group, noise: Texture) {
    noise.wrapS = RepeatWrapping;
    noise.wrapT = RepeatWrapping;

    this.revealUniforms = {
      uTrail: { value: this.trail },
      uTrailMin: { value: new Vector2(-1e3, -1e3) },
      uTrailMax: { value: new Vector2(1e3, 1e3) },
      uSweep: { value: this.sweepTrail },
      uSweepMin: { value: new Vector2(-1e3, -1e3) },
      uSweepMax: { value: new Vector2(1e3, 1e3) },
      uSweepPace: { value: 0 },
      uSweepWarp: { value: DEFAULT_PARAMS.sweepWarp },
      uSweepLength: { value: DEFAULT_PARAMS.sweepLength },
      uSweepRadius: { value: DEFAULT_PARAMS.sweepRadius },
      uAspect: { value: this.aspect },
      uRadius: { value: DEFAULT_PARAMS.trailRadius },
      uIdleScale: { value: DEFAULT_PARAMS.trailIdleScale },
      uTaper: { value: DEFAULT_PARAMS.trailTaper },
      uTaperIdle: { value: DEFAULT_PARAMS.trailTaperIdle },
      uTaperFast: { value: DEFAULT_PARAMS.trailTaperFast },
      uLength: { value: DEFAULT_PARAMS.trailLength },
      uPace: { value: 0 },
      uGateStart: { value: DEFAULT_PARAMS.paceThreshold },
      uGateWidth: { value: DEFAULT_PARAMS.paceRamp },
      uWarpScale: { value: DEFAULT_PARAMS.revealWarpScale },
      uTime: { value: 0 },
      uThreshold: { value: DEFAULT_PARAMS.revealThreshold },
      uEdge: { value: DEFAULT_PARAMS.revealEdge },
      uWarp: { value: DEFAULT_PARAMS.revealWarp },
      uRevealMix: { value: 0 },
      uNoiseTex: { value: noise },
      uIntro: { value: 0 },
      uBurnStart: { value: DEFAULT_PARAMS.burnStart },
      uBurnSoft: { value: DEFAULT_PARAMS.burnSoftness },
      uBurnGlow: { value: DEFAULT_PARAMS.burnGlow },
      uBurnColor: { value: new Color(readToken('--color-burn', '#02d2e3')) },
    };

    root.traverse((object) => {
      if (!(object as Mesh).isMesh) return;
      const mesh = object as Mesh;
      const shell = mesh.material as MeshStandardMaterial;

      shell.side = FrontSide;
      shell.transparent = true;
      shell.depthWrite = false;
      shell.envMapIntensity = 1.4;

      this.injectRevealMask(shell);
      mesh.renderOrder = 2;
      this.shellMaterial = shell;

      for (const map of [
        shell.map,
        shell.normalMap,
        shell.roughnessMap,
        shell.metalnessMap,
        shell.emissiveMap,
      ]) {
        if (map && !this.helmetTextures.includes(map)) {
          this.helmetTextures.push(map);
        }
      }
    });

    const bounds = new Box3().setFromObject(root);
    const size = bounds.getSize(new Vector3());
    // Fit cleanly over Manoj's measured hair-to-chin head height (~1.88 world units)
    const scale = (HEAD_HEIGHT * 0.42) / size.y;
    root.scale.setScalar(scale);
    bounds.setFromObject(root);
    const center = bounds.getCenter(new Vector3());
    root.position.sub(center);
    this.helmetPivot.position.copy(HELMET_WORN_OFFSET);

    this.helmetPivot.add(root);
    this.helmetGroup.updateMatrixWorld(true);
    this.buildOutline(root);
  }

  private buildOutline(root: Group) {
    const toGroupLocal = this.helmetPivot.matrixWorld.clone().invert();
    const geometries: BufferGeometry[] = [];
    root.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh || !mesh.visible || !mesh.geometry) return;
      const geometry = mesh.geometry.clone();
      geometry.applyMatrix4(
        new Matrix4().multiplyMatrices(toGroupLocal, mesh.matrixWorld),
      );
      for (const name of Object.keys(geometry.attributes)) {
        if (name !== 'position') geometry.deleteAttribute(name);
      }
      geometries.push(geometry);
    });
    if (!geometries.length) return;

    const merged = mergeGeometries(geometries, false);
    for (const geometry of geometries) geometry.dispose();
    if (!merged) return;

    merged.computeBoundingBox();
    const bounds = merged.boundingBox;
    const minY = bounds?.min.y ?? 0;
    const rangeY = bounds ? bounds.max.y - bounds.min.y : 1;

    this.outlineMaterial = new ShaderMaterial({
      vertexShader: outlineVertex,
      fragmentShader: outlineFragment,
      wireframe: true,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPeriod: { value: DEFAULT_PARAMS.outlinePeriod },
        uStagger: { value: DEFAULT_PARAMS.outlineStagger },
        uOpacity: { value: DEFAULT_PARAMS.outlineOpacity },
        uWidth: { value: DEFAULT_PARAMS.outlineWidth },
        uLightness: { value: DEFAULT_PARAMS.outlineLightness },
        uBase: { value: DEFAULT_PARAMS.outlineBase },
        uRevealMix: { value: 0 },
        uColor: { value: new Color(readToken('--color-burn', '#02d2e3')) },
        uMinY: { value: minY },
        uRangeY: { value: rangeY },
      },
    });

    const outline = new Mesh(merged, this.outlineMaterial);
    outline.renderOrder = 3;
    outline.visible = this._tier.outline;
    this.outlineMesh = outline;
    this.helmetPivot.add(outline);
  }

  private injectRevealMask(material: MeshStandardMaterial) {
    const uniforms = this.revealUniforms;
    if (!uniforms) return;

    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec4 vRevealClip;',
        )
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvRevealClip = gl_Position;',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec4 vRevealClip;
           uniform float uIntro;
           uniform float uBurnStart;
           uniform float uBurnSoft;
           uniform float uBurnGlow;
           uniform vec3 uBurnColor;
           ${buildRevealDeclarations(this.samples)}`,
        )
        .replace(
          '#include <alphamap_fragment>',
          `#include <alphamap_fragment>
           vec2 revealNdc = vRevealClip.xy / vRevealClip.w;

           float burnFront = smoothstep(uBurnStart, 1.0, uIntro);
           float burnNoise = texture2D(uNoiseTex, revealNdc * 0.5 + 0.5).r;
           float burnHeight = 1.0 - (revealNdc.y * 0.5 + 0.5);
           float burnAt = mix(burnHeight, burnNoise, 0.45);
           float intact = smoothstep(
             burnFront - uBurnSoft,
             burnFront + uBurnSoft,
             burnAt
           );

           float mask = max(revealTrail(revealNdc), intact);
           diffuseColor.a *= mask * uRevealMix;

           float burnEdge = 4.0 * intact * (1.0 - intact);
           diffuseColor.rgb += uBurnColor * burnEdge * uBurnGlow * uRevealMix;`,
        );
    };
  }

  private buildBackdrop(noise: Texture) {
    const uniforms = this.revealUniforms;
    if (!uniforms) return;

    this.backdropMaterial = new ShaderMaterial({
      vertexShader: backdropVertex,
      fragmentShader: buildBackdropFragment(this.samples),
      transparent: true,
      depthWrite: false,
      uniforms: {
        ...uniforms,
        uNoiseTex: { value: noise },
        uBackground: { value: new Color(readToken('--hero-sky-top', '#07080c')) },
        uLineColor: { value: new Color(readToken('--hero-contour-light', '#181c24')) },
        uRevealColor: {
          value: new Color().setScalar(DEFAULT_PARAMS.bgRevealLightness),
        },
        uRevealColorAlt: {
          value: new Color().setScalar(DEFAULT_PARAMS.bgRevealLightnessAlt),
        },
        uLineScale: { value: DEFAULT_PARAMS.bgLineScale },
        uLineCount: { value: DEFAULT_PARAMS.bgLineCount },
        uLineThickness: { value: DEFAULT_PARAMS.bgLineThickness },
        uLineOpacity: { value: DEFAULT_PARAMS.bgLineOpacity },
        uWaveAmount: { value: DEFAULT_PARAMS.bgWaveAmount },
        uWaveSpeed: { value: DEFAULT_PARAMS.bgWaveSpeed },
        uRevealOpacity: { value: DEFAULT_PARAMS.bgRevealOpacity },
      },
    });

    const backdrop = new Mesh(new PlaneGeometry(1, 1), this.backdropMaterial);
    backdrop.position.z = BACKDROP_Z;
    backdrop.renderOrder = -2;
    this.backdropMesh = backdrop;
    this.scene.add(backdrop);
  }
}
