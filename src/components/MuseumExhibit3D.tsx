import { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  WebGLRenderer,
} from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { createGpuParticleField } from '../lib/gpuParticles3D';
import { buildMuseumExhibits, type ExhibitId } from '../lib/museumExhibits3D';
import { createCinematicPostPipeline } from '../lib/postProcessing3D';

interface MuseumExhibit3DProps {
  activeExhibit: ExhibitId;
  skillIndex: number;
  inspecting: boolean;
  crackEpoch?: number;
}

function createRadialFloorMaskTexture(): CanvasTexture | null {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, size * 0.14, half, half, half);
  grad.addColorStop(0, 'rgba(7, 8, 12, 0.22)');
  grad.addColorStop(0.55, 'rgba(7, 8, 12, 0.74)');
  grad.addColorStop(1, 'rgba(7, 8, 12, 1)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createGalleryEnv(): Scene {
  const env = new Scene();
  env.background = new Color(0x07090f);

  const lights: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
    hex: number;
  }> = [
    { pos: [0, 7, 3], rot: [Math.PI * 0.42, 0, 0], scale: [14, 4.5, 1], hex: 0xdce8f8 },
    { pos: [-7, 2, 4], rot: [0.22, 0.92, 0], scale: [7, 5, 1], hex: 0xf4f7fc },
    { pos: [7, 1.5, 3], rot: [-0.2, -0.88, 0], scale: [7, 5, 1], hex: 0x84afe5 },
    { pos: [0, -6, 2], rot: [-Math.PI * 0.4, 0, 0], scale: [10, 4, 1], hex: 0x0d1424 },
  ];

  for (const cfg of lights) {
    const panel = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ color: cfg.hex, toneMapped: false }),
    );
    panel.position.set(...cfg.pos);
    panel.rotation.set(...cfg.rot);
    panel.scale.set(...cfg.scale);
    env.add(panel);
  }
  return env;
}

export function MuseumExhibit3D({
  activeExhibit,
  skillIndex,
  inspecting,
  crackEpoch = 0,
}: MuseumExhibit3DProps) {
  const reducedMotion = useReducedMotionPreference();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ activeExhibit, skillIndex, inspecting, crackEpoch });
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    stateRef.current = { activeExhibit, skillIndex, inspecting, crackEpoch };
  }, [activeExhibit, skillIndex, inspecting, crackEpoch]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;

    const pmrem = new PMREMGenerator(renderer);
    const envScene = createGalleryEnv();
    const envRT = pmrem.fromScene(envScene, 0.04);
    envScene.traverse((obj) => {
      const mesh = obj as Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material && !Array.isArray(mesh.material)) mesh.material.dispose();
    });
    pmrem.dispose();

    const scene = new Scene();
    scene.background = new Color(0x07080c);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.48;

    const camera = new PerspectiveCamera(36, 1, 0.1, 35);
    camera.position.set(0, 0.32, 5.4);
    camera.lookAt(0, -0.1, 0);

    // Shadow-casting cool studio key light + sapphire rim + pointer spot
    const keyLight = new DirectionalLight(0xf4f7fc, 2.55);
    keyLight.position.set(3.2, 4.4, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -2.6;
    keyLight.shadow.camera.right = 2.6;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -2.6;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.bias = -0.0001;
    scene.add(keyLight);

    const coolRimLight = new DirectionalLight(0x4f88d8, 1.65);
    coolRimLight.position.set(-4.2, -0.8, 2.6);
    scene.add(coolRimLight);

    const pointerSpot = new PointLight(0x84afe5, 4.8, 9.5, 1.6);
    pointerSpot.position.set(0.6, 0.6, 2.6);
    scene.add(pointerSpot);

    const stageRoot = new Group();
    stageRoot.position.y = 0.08;
    scene.add(stageRoot);

    const exhibits = buildMuseumExhibits();
    (Object.keys(exhibits.groups) as ExhibitId[]).forEach((key) => {
      exhibits.groups[key].visible = key === stateRef.current.activeExhibit;
      stageRoot.add(exhibits.groups[key]);
    });

    // Live Planar Mirror Reflection Podium (Reflector + dark vignette attenuation layer)
    const mirrorGeo = new CircleGeometry(2.5, 64);
    const mirror = new Reflector(mirrorGeo, {
      color: 0x0d1320,
      textureWidth: 512,
      textureHeight: 512,
      clipBias: 0.003,
      multisample: 0,
    });
    mirror.position.set(0, -1.32, 0);
    mirror.rotation.x = -Math.PI / 2;
    scene.add(mirror);

    const veilTex = createRadialFloorMaskTexture();
    const veilGeo = new PlaneGeometry(5.2, 5.2);
    const veilMat = new MeshBasicMaterial({
      map: veilTex,
      color: 0xffffff,
      transparent: true,
      depthWrite: false,
    });
    const mirrorVeil = new Mesh(veilGeo, veilMat);
    mirrorVeil.position.set(0, -1.312, 0);
    mirrorVeil.rotation.x = -Math.PI / 2;
    scene.add(mirrorVeil);

    // 100% GPU-shader animated ice-white & sapphire dust motes
    const gpuParticles = createGpuParticleField({
      count: 280,
      bounds: [4.8, 3.4, 3.2],
      pointSize: 18,
      colorA: 0xdce8f8,
      colorB: 0x84afe5,
      intensity: 1.35,
    });
    scene.add(gpuParticles.points);

    // Multi-pass HDR Post-Processing: Motion Blur -> HDR Bloom -> Color Grading -> OutputPass
    const initW = container.clientWidth || 420;
    const initH = container.clientHeight || 420;
    const pipeline = createCinematicPostPipeline({
      renderer,
      scene,
      camera,
      width: initW,
      height: initH,
      bloomStrength: 0.36,
      bloomRadius: 0.44,
      bloomThreshold: 0.85,
      maxMotionBlur: 0.52,
      shadowTint: [0.94, 0.96, 1.05],
      highlightTint: [0.98, 1.0, 1.04],
      vignette: 0.24,
    });

    const updateSize = () => {
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 420;
      const aspect = w / Math.max(1, h);
      camera.fov = aspect > 1.55 ? Math.min(48, 36 + (aspect - 1.55) * 12) : 36;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      pipeline.resize(w, h);
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    let inView = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    let dragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let dragVelX = 0;
    let dragVelY = 0;
    const cursorNdc = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width && rect.height) {
        cursorNdc.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
        cursorNdc.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      }
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragVelX = dx * 0.011;
      dragVelY = dy * 0.011;
      dragOffsetY += dragVelX;
      dragOffsetX = Math.max(-1.1, Math.min(1.1, dragOffsetX + dragVelY));
    };

    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    let prevExhibit = stateRef.current.activeExhibit;
    let prevCrackEpoch = stateRef.current.crackEpoch;
    let morphScale = 1;
    let crackSpinBurst = 0;
    let currentScale = stateRef.current.inspecting ? 1.16 : 0.96;
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!inView || document.hidden) return;

      const {
        activeExhibit: curEx,
        skillIndex: curSk,
        inspecting: isInspect,
        crackEpoch: curCrack,
      } = stateRef.current;

      let switchBurst = 0;
      if (curEx !== prevExhibit) {
        exhibits.groups[prevExhibit].visible = false;
        exhibits.groups[curEx].visible = true;
        prevExhibit = curEx;
        morphScale = 0.7;
        switchBurst = 0.8;
      }
      if (curCrack !== prevCrackEpoch) {
        prevCrackEpoch = curCrack;
        morphScale = 0.62;
        crackSpinBurst = 0.24;
      }
      morphScale += (1 - morphScale) * 0.14;
      crackSpinBurst *= 0.92;

      const targetZoomScale = isInspect ? 1.14 : 0.96;
      currentScale += (targetZoomScale - currentScale) * 0.1;

      const t = (now - start) / 1000;
      if (!reducedMotion) {
        if (!dragging) {
          dragOffsetY += dragVelX + crackSpinBurst;
          dragOffsetX = Math.max(-1.1, Math.min(1.1, dragOffsetX + dragVelY));
          dragVelX *= 0.92;
          dragVelY *= 0.92;
        }

        const autoSpin = isInspect ? t * 0.2 : t * 0.34;
        stageRoot.rotation.y = autoSpin + dragOffsetY + cursorNdc.x * 0.28;
        stageRoot.rotation.x = 0.18 + dragOffsetX - cursorNdc.y * 0.22;
        stageRoot.position.y = 0.08 + Math.sin(t * 1.4) * 0.05;
        stageRoot.scale.setScalar(morphScale * currentScale);

        pointerSpot.position.x += (cursorNdc.x * 2.4 - pointerSpot.position.x) * 0.1;
        pointerSpot.position.y += (-cursorNdc.y * 1.8 - pointerSpot.position.y) * 0.1;

        const spinSpeed =
          Math.abs(dragVelX) * 26 + Math.abs(dragVelY) * 26 + crackSpinBurst * 2.5 + switchBurst;
        pipeline.setMotionBlur(spinSpeed);
        gpuParticles.update(t, cursorNdc.x, cursorNdc.y);
      } else {
        stageRoot.scale.setScalar(targetZoomScale);
        pipeline.setMotionBlur(0);
        gpuParticles.update(0, 0, 0);
      }

      exhibits.animate(curEx, t, curSk);
      pipeline.render();
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      exhibits.disposables.forEach((d) => d.dispose());
      pipeline.dispose();
      mirror.dispose();
      mirrorGeo.dispose();
      veilGeo.dispose();
      veilMat.dispose();
      veilTex?.dispose();
      gpuParticles.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [reducedMotion]);

  if (webglFailed) return null;

  return (
    <div
      ref={containerRef}
      data-cursor="3d"
      className="relative h-[clamp(144px,22dvh,188px)] w-full overflow-hidden rounded-2xl sm:h-[clamp(210px,33dvh,290px)] lg:h-[clamp(260px,46dvh,430px)]"
      style={{
        maskImage: 'radial-gradient(ellipse 96% 94% at 50% 50%, black 76%, transparent 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block h-full w-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}
