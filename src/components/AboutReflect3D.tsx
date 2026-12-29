import { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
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
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

function createStudioEnvironment(): Scene {
  const env = new Scene();
  env.background = new Color(0x0b0e14);

  const panels: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
    hex: number;
  }> = [
    { pos: [0, 6, 3], rot: [Math.PI * 0.4, 0, 0], scale: [10, 4, 1], hex: 0xf6f8fc },
    { pos: [-6, 2, 4], rot: [0.2, 0.9, 0], scale: [6, 5, 1], hex: 0x02d2e3 },
    { pos: [6, -1, 3], rot: [-0.2, -0.8, 0], scale: [6, 4, 1], hex: 0xdbe6f4 },
    { pos: [0, -5, -2], rot: [-Math.PI * 0.45, 0, 0], scale: [8, 4, 1], hex: 0x0b6e82 },
  ];

  for (const panel of panels) {
    const mesh = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ color: panel.hex, toneMapped: false }),
    );
    mesh.position.set(...panel.pos);
    mesh.rotation.set(...panel.rot);
    mesh.scale.set(...panel.scale);
    env.add(mesh);
  }
  return env;
}

export function AboutReflect3D() {
  const reducedMotion = useReducedMotionPreference();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [entered, setEntered] = useState(reducedMotion);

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
    const carbonCss = styles.getPropertyValue('--color-carbon').trim();
    const accentCss = styles.getPropertyValue('--color-accent').trim();
    const burnCss = styles.getPropertyValue('--color-burn').trim();
    const titaniumCss = styles.getPropertyValue('--color-carbon-titanium').trim();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new Scene();
    const camera = new PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 0, 6.4);

    // PMREM studio environment gives mirror-clear specular reflections across chrome & glass
    const envScene = createStudioEnvironment();
    const pmrem = new PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(envScene, 0.035).texture;
    scene.environment = envTexture;
    envScene.traverse((obj) => {
      const m = obj as Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material && !Array.isArray(m.material)) m.material.dispose();
    });
    pmrem.dispose();

    const keyLight = new DirectionalLight(0xfcfdfe, 2.6);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new DirectionalLight(
      burnCss ? new Color(burnCss) : 0x02d2e3,
      3.0,
    );
    rimLight.position.set(-5, -2, 3);
    scene.add(rimLight);

    const fillLight = new DirectionalLight(
      accentCss ? new Color(accentCss) : 0x0b6e82,
      1.4,
    );
    fillLight.position.set(0, -5, -2);
    scene.add(fillLight);

    const assembly = new Group();
    scene.add(assembly);

    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Inner refractive obsidian-iridescent faceted crystal core
    const innerCrystalGeo = new OctahedronGeometry(0.62, 1);
    const innerCrystalMat = new MeshPhysicalMaterial({
      color: burnCss ? new Color(burnCss) : new Color(0x02d2e3),
      emissive: accentCss ? new Color(accentCss) : new Color(0x0b6e82),
      emissiveIntensity: 0.45,
      metalness: 0.35,
      roughness: 0.12,
      transparent: true,
      opacity: 0.85,
      envMapIntensity: 1.8,
    });
    const innerCrystal = new Mesh(innerCrystalGeo, innerCrystalMat);
    assembly.add(innerCrystal);
    disposables.push(innerCrystalGeo, innerCrystalMat);

    // 2. Outer glossy liquid-chrome dark-glass sphere shell
    const glassShellGeo = new IcosahedronGeometry(0.96, 3);
    const glassShellMat = new MeshPhysicalMaterial({
      color: carbonCss ? new Color(carbonCss) : new Color(0x0a0b0e),
      metalness: 0.25,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      iridescence: 0.85,
      iridescenceIOR: 1.35,
      transparent: true,
      opacity: 0.72,
      envMapIntensity: 2.1,
    });
    const glassShell = new Mesh(glassShellGeo, glassShellMat);
    assembly.add(glassShell);
    disposables.push(glassShellGeo, glassShellMat);

    // 3. Precision geodesic chrome cage framing the crystal core
    const cageGeo = new IcosahedronGeometry(1.06, 1);
    const cageMat = new MeshStandardMaterial({
      color: titaniumCss ? new Color(titaniumCss) : new Color(0xc7d2e2),
      metalness: 0.9,
      roughness: 0.15,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const cage = new Mesh(cageGeo, cageMat);
    assembly.add(cage);
    disposables.push(cageGeo, cageMat);

    // 4. Dual counter-rotating precision chrome & telemetry-cyan gimbal rings
    const outerRingGeo = new TorusGeometry(1.56, 0.044, 24, 108);
    const outerRingMat = new MeshStandardMaterial({
      color: titaniumCss ? new Color(titaniumCss) : new Color(0xd0d9e6),
      metalness: 0.95,
      roughness: 0.12,
      envMapIntensity: 1.9,
    });
    const outerRing = new Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI * 0.28;
    assembly.add(outerRing);
    disposables.push(outerRingGeo, outerRingMat);

    const innerRingGeo = new TorusGeometry(1.28, 0.032, 22, 96);
    const innerRingMat = new MeshStandardMaterial({
      color: burnCss ? new Color(burnCss) : new Color(0x02d2e3),
      emissive: burnCss ? new Color(burnCss) : new Color(0x02d2e3),
      emissiveIntensity: 0.28,
      metalness: 0.72,
      roughness: 0.18,
      envMapIntensity: 1.6,
    });
    const innerRing = new Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.y = Math.PI * 0.35;
    assembly.add(innerRing);
    disposables.push(innerRingGeo, innerRingMat);

    // 5. Orbiting metallic telemetry node attached to outer gimbal
    const nodeGeo = new SphereGeometry(0.11, 18, 18);
    const nodeMat = new MeshStandardMaterial({
      color: burnCss ? new Color(burnCss) : new Color(0x02d2e3),
      emissive: burnCss ? new Color(burnCss) : new Color(0x02d2e3),
      emissiveIntensity: 0.75,
      metalness: 0.5,
      roughness: 0.15,
    });
    const satelliteA = new Mesh(nodeGeo, nodeMat);
    satelliteA.position.set(1.56, 0, 0);
    const satelliteB = new Mesh(nodeGeo, nodeMat);
    satelliteB.position.set(-1.56, 0, 0);
    outerRing.add(satelliteA, satelliteB);
    disposables.push(nodeGeo, nodeMat);

    // 6. Subtle orbital sparkle dust field around gyroscope
    const sparkCount = 42;
    const sparkPositions = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / sparkCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.65 + (i % 4) * 0.14;
      sparkPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      sparkPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      sparkPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const sparkGeo = new BufferGeometry();
    sparkGeo.setAttribute('position', new BufferAttribute(sparkPositions, 3));
    const sparkMat = new PointsMaterial({
      color: burnCss ? new Color(burnCss) : new Color(0x02d2e3),
      size: 0.045,
      transparent: true,
      opacity: 0.72,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const sparks = new Points(sparkGeo, sparkMat);
    assembly.add(sparks);
    disposables.push(sparkGeo, sparkMat);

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

    const pointer = { x: 0.15, y: 0.1 };
    const smoothed = { x: 0.15, y: 0.1 };
    let inView = false;
    let scrollTilt = 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (entry.isIntersecting) setEntered(true);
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

    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const p = Math.min(1, Math.max(-1, (vh * 0.5 - rect.top) / vh));
      scrollTilt = p * 1.1;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (!inView || document.hidden) return;

      const t = (now - start) / 1000;
      if (!reducedMotion) {
        smoothed.x += (pointer.x - smoothed.x) * 0.08;
        smoothed.y += (pointer.y - smoothed.y) * 0.08;

        innerCrystal.rotation.y = -t * 0.68 + smoothed.x * 0.9;
        innerCrystal.rotation.x = t * 0.44 - smoothed.y * 0.6;
        const pulse = 1 + Math.sin(t * 2.2) * 0.05;
        innerCrystal.scale.setScalar(pulse);

        glassShell.rotation.y = t * 0.34 + smoothed.x * 0.75 + scrollTilt;
        glassShell.rotation.x = t * 0.2 - smoothed.y * 0.48;

        cage.rotation.y = -t * 0.24 + smoothed.x * 0.5;
        cage.rotation.z = t * 0.18;

        outerRing.rotation.z = t * 0.42 + scrollTilt * 0.9;
        outerRing.rotation.y = smoothed.x * 0.55;
        outerRing.rotation.x = Math.PI * 0.28 + Math.sin(t * 0.9) * 0.14;

        innerRing.rotation.x = -t * 0.52 - smoothed.y * 0.6;
        innerRing.rotation.z = scrollTilt * 1.3;

        sparks.rotation.y = t * 0.15;
        sparks.rotation.x = Math.sin(t * 0.4) * 0.12;

        keyLight.position.x = 4 + smoothed.x * 4.5;
        keyLight.position.y = 5 - smoothed.y * 4.5;
        rimLight.position.x = -5 + smoothed.x * 2.5;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      disposables.forEach((d) => d.dispose());
      envTexture.dispose();
      renderer.dispose();
    };
  }, [reducedMotion]);

  if (webglFailed) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        opacity: entered ? 1 : 0,
        transform:
          reducedMotion || entered
            ? 'translateY(0px) scale(1) rotate(0deg)'
            : 'translateY(42px) scale(0.82) rotate(-18deg)',
        transition: reducedMotion
          ? 'none'
          : 'transform 780ms cubic-bezier(0.34, 1.56, 0.64, 1) 80ms, opacity 520ms cubic-bezier(0.22, 1, 0.36, 1) 80ms',
      }}
      className="pointer-events-none relative h-52 w-52 shrink-0 sm:h-60 sm:w-60"
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}
