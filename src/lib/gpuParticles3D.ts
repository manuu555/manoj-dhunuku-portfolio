import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Points,
  ShaderMaterial,
  Vector2,
} from 'three';

const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointSize;
  uniform vec2 uPointer;
  uniform float uSpread;
  attribute vec3 aSeed;
  attribute float aSize;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    vec3 p = position;

    // 100% GPU-driven curl-like orbital drift + depth breathing (zero CPU updates)
    float speed = 0.22 + aSeed.x * 0.45;
    float t = uTime * speed + aSeed.y * 6.28318;
    p.x += sin(t * 0.85 + p.y * 1.4) * 0.18 + uPointer.x * (0.14 * (0.4 + aSeed.z));
    p.y += mod(aSeed.y * uSpread + uTime * (0.06 + aSeed.z * 0.08), uSpread) - uSpread * 0.5;
    p.z += cos(t * 0.72 + p.x * 1.2) * 0.16 - uPointer.y * 0.08;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(1.0, -mvPos.z);
    float twinkle = 0.55 + 0.45 * sin(uTime * (1.8 + aSeed.z * 2.4) + aSeed.x * 12.0);
    gl_PointSize = clamp((uPointSize * aSize * twinkle * uPixelRatio) / dist, 1.2, 22.0);

    vAlpha = twinkle * (0.36 + aSeed.z * 0.55);
    vWarmth = aSeed.x;
  }
`;

const particleFragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uIntensity;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;

    // Crisp hot pinpoint core + soft optical bokeh halo so HDR Bloom catches bright sparks
    float core = exp(-d * 10.5) * 1.45;
    float halo = smoothstep(0.5, 0.06, d) * 0.55;
    vec3 col = mix(uColorA, uColorB, vWarmth) * (core + halo) * uIntensity;

    gl_FragColor = vec4(col, (core + halo) * vAlpha);
  }
`;

export interface GpuParticleField {
  points: Points;
  update: (timeSec: number, pointerX?: number, pointerY?: number) => void;
  dispose: () => void;
}

export function createGpuParticleField(options: {
  count: number;
  bounds: [number, number, number];
  pointSize?: number;
  colorA?: number | string;
  colorB?: number | string;
  intensity?: number;
}): GpuParticleField {
  const {
    count,
    bounds,
    pointSize = 18,
    colorA = 0x84afe5,
    colorB = 0xf6f7fa,
    intensity = 1.25,
  } = options;

  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * bounds[0];
    positions[i * 3 + 1] = (Math.random() - 0.5) * bounds[1];
    positions[i * 3 + 2] = (Math.random() - 0.5) * bounds[2];

    seeds[i * 3] = Math.random();
    seeds[i * 3 + 1] = Math.random();
    seeds[i * 3 + 2] = Math.random();

    sizes[i] = 0.55 + Math.random() * 1.15;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 3));
  geometry.setAttribute('aSize', new BufferAttribute(sizes, 1));

  const material = new ShaderMaterial({
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uPointSize: { value: pointSize },
      uPointer: { value: new Vector2(0, 0) },
      uSpread: { value: Math.max(1.5, bounds[1]) },
      uColorA: { value: new Color(colorA) },
      uColorB: { value: new Color(colorB) },
      uIntensity: { value: intensity },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
  });

  const points = new Points(geometry, material);
  points.frustumCulled = false;

  const update = (timeSec: number, pointerX = 0, pointerY = 0) => {
    material.uniforms.uTime.value = timeSec;
    material.uniforms.uPointer.value.set(pointerX, pointerY);
  };

  const dispose = () => {
    geometry.dispose();
    material.dispose();
  };

  return { points, update, dispose };
}
