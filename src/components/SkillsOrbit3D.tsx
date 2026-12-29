import { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

export type SkillLayerId = 'all' | 'frontend' | 'backend' | 'database' | 'tools';

interface SkillsOrbit3DProps {
  activeLayer: SkillLayerId;
  activeSkillKey: string;
}

const LAYER_ORDER: Array<Exclude<SkillLayerId, 'all'>> = [
  'frontend',
  'backend',
  'database',
  'tools',
];

const LAYER_CAMERA_TARGET: Record<SkillLayerId, { rx: number; ry: number }> = {
  all: { rx: 0.24, ry: 0.38 },
  frontend: { rx: 0.52, ry: -0.45 },
  backend: { rx: -0.34, ry: 0.72 },
  database: { rx: 0.78, ry: 0.24 },
  tools: { rx: -0.58, ry: -0.76 },
};

function createSparkTexture(): CanvasTexture | null {
  const size = 96;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(220, 227, 239, 0.95)');
  grad.addColorStop(0.5, 'rgba(152, 169, 196, 0.42)');
  grad.addColorStop(1, 'rgba(17, 21, 34, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Delicate cross flare for bright optical glint
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(half, half - 22);
  ctx.lineTo(half, half + 22);
  ctx.moveTo(half - 22, half);
  ctx.lineTo(half + 22, half);
  ctx.stroke();

  const tex = new CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createOrbitEnv(): Scene {
  const env = new Scene();
  env.background = new Color(0x111522);

  const panels: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
    hex: number;
  }> = [
    { pos: [0, 7, 3], rot: [Math.PI * 0.42, 0, 0], scale: [14, 4.5, 1], hex: 0xffffff },
    { pos: [-7, 2.5, 4], rot: [0.22, 0.95, 0], scale: [7, 5, 1], hex: 0xdce3ef },
    { pos: [7, -0.5, 3], rot: [-0.2, -0.85, 0], scale: [7, 4.5, 1], hex: 0x98a9c4 },
    { pos: [0, -6, 2], rot: [-Math.PI * 0.4, 0, 0], scale: [10, 4, 1], hex: 0x303d59 },
  ];

  for (const p of panels) {
    const m = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ color: p.hex, toneMapped: false }),
    );
    m.position.set(...p.pos);
    m.rotation.set(...p.rot);
    m.scale.set(...p.scale);
    env.add(m);
  }
  return env;
}

export function SkillsOrbit3D({
  activeLayer,
  activeSkillKey,
}: SkillsOrbit3DProps) {
  const reducedMotion = useReducedMotionPreference();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerRef = useRef<SkillLayerId>(activeLayer);
  const skillRef = useRef<string>(activeSkillKey);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    layerRef.current = activeLayer;
    skillRef.current = activeSkillKey;
  }, [activeLayer, activeSkillKey]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const styles = getComputedStyle(document.documentElement);
    const inkCss = styles.getPropertyValue('--color-skill-ink').trim();
    const secCss = styles.getPropertyValue('--color-skill-secondary').trim();
    const accentCss = styles.getPropertyValue('--color-skill-accent').trim();
    const raisedCss = styles.getPropertyValue('--color-skill-raised').trim();

    const iceCol = inkCss ? new Color(inkCss) : new Color(0xdce3ef);
    const periwinkleCol = secCss ? new Color(secCss) : new Color(0x98a9c4);
    const slateBlueCol = accentCss ? new Color(accentCss) : new Color(0x303d59);
    const raisedCol = raisedCss ? new Color(raisedCss) : new Color(0x1e263b);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;

    const scene = new Scene();
    const camera = new PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.04, 5.75);

    const envScene = createOrbitEnv();
    const pmrem = new PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(envScene, 0.035).texture;
    scene.environment = envTex;
    envScene.traverse((obj) => {
      const m = obj as Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material && !Array.isArray(m.material)) m.material.dispose();
    });
    pmrem.dispose();

    const keyLight = new DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const rimLight = new DirectionalLight(periwinkleCol, 2.6);
    rimLight.position.set(-5, -2, 3);
    scene.add(rimLight);

    const coreLight = new PointLight(iceCol, 3.2, 6);
    coreLight.position.set(0, 0, 0.8);
    scene.add(coreLight);

    const root = new Group();
    scene.add(root);

    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Inner illuminated octahedral crystal prism
    const coreGeo = new OctahedronGeometry(0.42, 0);
    const coreMat = new MeshPhysicalMaterial({
      color: iceCol,
      emissive: periwinkleCol,
      emissiveIntensity: 0.65,
      metalness: 0.25,
      roughness: 0.08,
      iridescence: 0.9,
      iridescenceIOR: 1.4,
      transparent: true,
      opacity: 0.92,
      envMapIntensity: 2.2,
    });
    const core = new Mesh(coreGeo, coreMat);
    root.add(core);
    disposables.push(coreGeo, coreMat);

    // 2. Sculpted smoked steel-glass orb catching sharp curved studio reflections
    const orbGeo = new SphereGeometry(0.84, 48, 48);
    const orbMat = new MeshPhysicalMaterial({
      color: raisedCol,
      metalness: 0.35,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      iridescence: 0.95,
      iridescenceIOR: 1.42,
      transparent: true,
      opacity: 0.72,
      envMapIntensity: 2.5,
    });
    const orb = new Mesh(orbGeo, orbMat);
    root.add(orb);
    disposables.push(orbGeo, orbMat);

    // 3. Delicate counter-rotating silver geodesic wireframe shell
    const latticeGeo = new IcosahedronGeometry(0.92, 1);
    const latticeMat = new MeshStandardMaterial({
      color: periwinkleCol,
      metalness: 0.88,
      roughness: 0.16,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const lattice = new Mesh(latticeGeo, latticeMat);
    root.add(lattice);
    disposables.push(latticeGeo, latticeMat);

    // 4. Four machined chrome rings (framed tightly so all 4 stay visible)
    const ringConfigs = [
      { radius: 1.1, tube: 0.024, rx: 0.48, ry: 0.22, speed: 0.48 },
      { radius: 1.28, tube: 0.022, rx: -0.44, ry: 0.78, speed: -0.38 },
      { radius: 1.46, tube: 0.02, rx: 0.82, ry: -0.48, speed: 0.32 },
      { radius: 1.64, tube: 0.018, rx: -0.68, ry: -0.66, speed: -0.26 },
    ];

    const rings: Array<{
      group: Group;
      ringMat: MeshStandardMaterial;
      nodeMat: MeshStandardMaterial;
      speed: number;
      scale: number;
      intensity: number;
    }> = [];

    const sharedNodeGeo = new SphereGeometry(0.068, 16, 16);
    disposables.push(sharedNodeGeo);

    ringConfigs.forEach((cfg) => {
      const group = new Group();
      group.rotation.set(cfg.rx, cfg.ry, 0);

      const ringGeo = new TorusGeometry(cfg.radius, cfg.tube, 20, 96);
      const ringMat = new MeshStandardMaterial({
        color: periwinkleCol,
        emissive: slateBlueCol,
        emissiveIntensity: 0.16,
        metalness: 0.92,
        roughness: 0.12,
        envMapIntensity: 2.0,
      });
      const ringMesh = new Mesh(ringGeo, ringMat);

      const nodeMat = new MeshStandardMaterial({
        color: iceCol,
        emissive: iceCol,
        emissiveIntensity: 0.55,
        metalness: 0.45,
        roughness: 0.1,
      });
      const satA = new Mesh(sharedNodeGeo, nodeMat);
      satA.position.set(cfg.radius, 0, 0);
      const satB = new Mesh(sharedNodeGeo, nodeMat);
      satB.position.set(-cfg.radius, 0, 0);

      group.add(ringMesh, satA, satB);
      root.add(group);
      disposables.push(ringGeo, ringMat, nodeMat);

      rings.push({
        group,
        ringMat,
        nodeMat,
        speed: cfg.speed,
        scale: 1,
        intensity: 0.16,
      });
    });

    // 5. Crisp optical starlight & shimmering orbital spark particles
    const sparkTex = createSparkTexture();
    if (sparkTex) disposables.push(sparkTex);

    const sparkCount = 96;
    const sparkBase = new Float32Array(sparkCount * 3);
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkPhases = new Float32Array(sparkCount);

    for (let i = 0; i < sparkCount; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / sparkCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.02 + (i % 7) * 0.14;
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);
      sparkBase[i * 3] = x;
      sparkBase[i * 3 + 1] = y;
      sparkBase[i * 3 + 2] = z;
      sparkPos[i * 3] = x;
      sparkPos[i * 3 + 1] = y;
      sparkPos[i * 3 + 2] = z;
      sparkPhases[i] = i * 0.43;
    }

    const sparkGeo = new BufferGeometry();
    sparkGeo.setAttribute('position', new BufferAttribute(sparkPos, 3));
    const sparkMat = new PointsMaterial({
      color: iceCol,
      map: sparkTex ?? undefined,
      size: 0.165,
      transparent: true,
      opacity: 0.88,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const sparks = new Points(sparkGeo, sparkMat);
    root.add(sparks);
    disposables.push(sparkGeo, sparkMat);

    // Secondary soft atmospheric bokeh sparks further out
    const haloCount = 36;
    const haloPos = new Float32Array(haloCount * 3);
    for (let i = 0; i < haloCount; i += 1) {
      const angle = (i / haloCount) * Math.PI * 2;
      const r = 1.55 + (i % 3) * 0.18;
      haloPos[i * 3] = Math.cos(angle) * r;
      haloPos[i * 3 + 1] = Math.sin(angle * 1.4) * 0.9;
      haloPos[i * 3 + 2] = Math.sin(angle) * r;
    }
    const haloGeo = new BufferGeometry();
    haloGeo.setAttribute('position', new BufferAttribute(haloPos, 3));
    const haloMat = new PointsMaterial({
      color: periwinkleCol,
      map: sparkTex ?? undefined,
      size: 0.24,
      transparent: true,
      opacity: 0.56,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const haloSparks = new Points(haloGeo, haloMat);
    root.add(haloSparks);
    disposables.push(haloGeo, haloMat);

    const syncSize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    const pointer = { x: 0.12, y: 0.08 };
    const smooth = { x: 0.12, y: 0.08 };
    const camRot = { rx: 0.24, ry: 0.38 };
    let pulseKick = 0;
    let prevSkillKey = skillRef.current;
    let inView = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const onMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!inView || document.hidden) return;

      const t = (now - start) / 1000;
      const currentLayer = layerRef.current;

      if (skillRef.current !== prevSkillKey) {
        prevSkillKey = skillRef.current;
        pulseKick = 0.28;
      }
      pulseKick *= 0.91;

      if (!reducedMotion) {
        smooth.x += (pointer.x - smooth.x) * 0.08;
        smooth.y += (pointer.y - smooth.y) * 0.08;

        const targetAngle = LAYER_CAMERA_TARGET[currentLayer];
        camRot.rx += (targetAngle.rx - camRot.rx) * 0.07;
        camRot.ry += (targetAngle.ry - camRot.ry) * 0.07;

        root.rotation.x = camRot.rx - smooth.y * 0.42;
        root.rotation.y = camRot.ry + smooth.x * 0.65 + t * 0.16;

        core.rotation.y = -t * 0.78;
        core.rotation.x = t * 0.52;
        core.scale.setScalar(1 + Math.sin(t * 2.3) * 0.06 + pulseKick * 0.65);
        coreMat.emissiveIntensity = 0.6 + Math.sin(t * 2.8) * 0.18 + pulseKick * 1.4;
        coreLight.intensity = 3.0 + Math.sin(t * 2.8) * 0.6 + pulseKick * 4.5;

        orb.rotation.y = t * 0.3;
        orb.rotation.x = -t * 0.18;

        lattice.rotation.y = -t * 0.26;
        lattice.rotation.z = t * 0.2;

        // Animate inner spark drift + radial flare when a skill chip triggers
        const posAttr = sparkGeo.getAttribute('position') as BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const expand = 1 + pulseKick * 0.24;
        for (let i = 0; i < sparkCount; i += 1) {
          const shimmer = 1 + Math.sin(t * 2.4 + sparkPhases[i]) * 0.075;
          const mult = shimmer * expand;
          arr[i * 3] = sparkBase[i * 3] * mult;
          arr[i * 3 + 1] = sparkBase[i * 3 + 1] * mult;
          arr[i * 3 + 2] = sparkBase[i * 3 + 2] * mult;
        }
        posAttr.needsUpdate = true;

        sparks.rotation.y = t * 0.36;
        sparks.rotation.x = Math.sin(t * 0.5) * 0.22;
        sparkMat.size = 0.165 + pulseKick * 0.12;
        sparkMat.opacity = Math.min(1, 0.84 + pulseKick * 0.5);

        haloSparks.rotation.y = -t * 0.22;
        haloSparks.rotation.z = t * 0.14;

        rings.forEach((r, idx) => {
          const isMatch =
            currentLayer === 'all' || LAYER_ORDER[idx] === currentLayer;
          const targetScale =
            currentLayer === 'all' ? 1 : isMatch ? 1.06 + pulseKick * 0.16 : 0.94;
          const targetIntensity =
            currentLayer === 'all' ? 0.2 : isMatch ? 0.85 : 0.06;

          r.scale += (targetScale - r.scale) * 0.1;
          r.intensity += (targetIntensity - r.intensity) * 0.1;

          r.group.scale.setScalar(r.scale);
          r.group.rotation.z = t * r.speed;
          r.ringMat.emissiveIntensity = r.intensity + (isMatch ? pulseKick * 0.9 : 0);
          r.ringMat.color.lerpColors(
            periwinkleCol,
            iceCol,
            isMatch ? 0.9 : 0.2,
          );
          r.nodeMat.emissiveIntensity = isMatch ? 0.95 + pulseKick * 1.2 : 0.2;
        });

        keyLight.position.x = 5 + smooth.x * 3.5;
        keyLight.position.y = 6 - smooth.y * 3.5;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      disposables.forEach((d) => d.dispose());
      envTex.dispose();
      renderer.dispose();
    };
  }, [reducedMotion]);

  if (webglFailed) return null;

  return (
    <div
      ref={containerRef}
      data-cursor="3d"
      aria-hidden="true"
      className="relative h-56 w-full sm:h-64 md:h-72"
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}
