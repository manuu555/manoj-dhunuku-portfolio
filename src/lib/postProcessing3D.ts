import {
  Camera,
  HalfFloatType,
  Scene,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { AfterimagePass } from 'three/addons/postprocessing/AfterimagePass.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// Filmic linear-space Color Grading shader: cool deep obsidian shadows + warm gallery highlights + calibrated saturation
const FilmicColorGradingShader = {
  uniforms: {
    tDiffuse: { value: null },
    uContrast: { value: 1.07 },
    uSaturation: { value: 1.08 },
    uShadowTint: { value: [0.94, 0.97, 1.06] },
    uHighlightTint: { value: [1.03, 1.01, 0.98] },
    uVignette: { value: 0.2 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uSaturation;
    uniform vec3 uShadowTint;
    uniform vec3 uHighlightTint;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = max(vec3(0.0), texel.rgb);

      // Filmic shoulder-preserving contrast around neutral pivot
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float shadowMix = 1.0 - smoothstep(0.0, 0.42, luma);
      float highMix = smoothstep(0.35, 1.1, luma);

      col *= mix(vec3(1.0), uShadowTint, shadowMix * 0.55);
      col *= mix(vec3(1.0), uHighlightTint, highMix * 0.35);

      // Saturation & gentle linear contrast lift
      col = mix(vec3(luma), col, uSaturation);
      col = max(vec3(0.0), (col - 0.18) * uContrast + 0.18);

      // Subtle optical lens vignette
      vec2 centered = vUv - vec2(0.5);
      float vig = 1.0 - dot(centered, centered) * uVignette;
      col *= clamp(vig, 0.72, 1.0);

      gl_FragColor = vec4(col, texel.a);
    }
  `,
};

export interface CinematicPostPipeline {
  render: () => void;
  resize: (width: number, height: number) => void;
  setMotionBlur: (velocity: number) => void;
  dispose: () => void;
}

export function createCinematicPostPipeline(options: {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: Camera;
  width: number;
  height: number;
  bloomStrength?: number;
  bloomRadius?: number;
  bloomThreshold?: number;
  maxMotionBlur?: number;
  shadowTint?: [number, number, number];
  highlightTint?: [number, number, number];
  vignette?: number;
}): CinematicPostPipeline {
  const {
    renderer,
    scene,
    camera,
    width,
    height,
    bloomStrength = 0.34,
    bloomRadius = 0.42,
    bloomThreshold = 0.85,
    maxMotionBlur = 0.56,
    shadowTint = [0.94, 0.97, 1.06],
    highlightTint = [1.03, 1.01, 0.98],
    vignette = 0.2,
  } = options;

  const safeW = Math.max(width, 64);
  const safeH = Math.max(height, 64);

  const renderTarget = new WebGLRenderTarget(safeW, safeH, {
    type: HalfFloatType,
    samples: 4,
  });

  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(safeW, safeH);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  // Adaptive optical Motion Blur (low damp at rest -> higher trail during spin/drag)
  const afterimagePass = new AfterimagePass(0.08);
  composer.addPass(afterimagePass);

  // Linear-space HDR Bloom targeting emissive hotspots
  const bloomPass = new UnrealBloomPass(
    new Vector2(safeW, safeH),
    bloomStrength,
    bloomRadius,
    bloomThreshold,
  );
  composer.addPass(bloomPass);

  // Custom linear Color Grading ShaderPass
  const colorGradePass = new ShaderPass(FilmicColorGradingShader);
  colorGradePass.uniforms.uShadowTint.value = shadowTint;
  colorGradePass.uniforms.uHighlightTint.value = highlightTint;
  colorGradePass.uniforms.uVignette.value = vignette;
  composer.addPass(colorGradePass);

  // Final ACES Filmic ToneMapping + sRGB OutputPass
  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  let currentDamp = 0.08;

  const setMotionBlur = (velocity: number) => {
    const targetDamp = Math.min(maxMotionBlur, Math.max(0.06, 0.06 + velocity * maxMotionBlur));
    currentDamp += (targetDamp - currentDamp) * 0.16;
    afterimagePass.damp = currentDamp;
  };

  const resize = (w: number, h: number) => {
    const nextW = Math.max(w, 64);
    const nextH = Math.max(h, 64);
    composer.setSize(nextW, nextH);
  };

  const render = () => {
    composer.render();
  };

  const dispose = () => {
    afterimagePass.dispose();
    bloomPass.dispose();
    colorGradePass.dispose();
    outputPass.dispose();
    renderTarget.dispose();
    composer.dispose();
  };

  return { render, resize, setMotionBlur, dispose };
}
