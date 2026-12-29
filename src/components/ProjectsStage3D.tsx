import { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { createGpuParticleField } from '../lib/gpuParticles3D';
import { createCinematicPostPipeline } from '../lib/postProcessing3D';
import type { ProjectCategory, ProjectPreviewVariant } from '../types/portfolio';

interface ProjectsStage3DProps {
  variant: ProjectPreviewVariant;
  projectTitle?: string;
  projectCategory?: ProjectCategory;
  techStack?: string[];
  className?: string;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function createBrushedMetalNormalMap(): CanvasTexture | null {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const v = Math.round(128 + Math.sin(y * 0.42) * 16);
    ctx.fillStyle = `rgb(128, ${v}, 255)`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new CanvasTexture(canvas);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

function createMirrorFadeTexture(): CanvasTexture | null {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, size * 0.12, half, half, half);
  grad.addColorStop(0, 'rgba(17, 20, 27, 0.22)');
  grad.addColorStop(0.55, 'rgba(17, 20, 27, 0.72)');
  grad.addColorStop(1, 'rgba(17, 20, 27, 1)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function enableShadows(root: Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
}

function disposeObjectTree(root: Object3D): void {
  const geos = new Set<BufferGeometry>();
  const mats = new Set<Material>();
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.geometry) geos.add(mesh.geometry);
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => mats.add(m));
      } else {
        mats.add(mesh.material);
      }
    }
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
}

function createSlateGalleryEnv(): Scene {
  const env = new Scene();
  env.background = new Color(0x0b0e14);

  const panels: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
    hex: number;
  }> = [
    { pos: [0, 7, 4], rot: [Math.PI * 0.44, 0, 0], scale: [14, 5, 1], hex: 0xf4f4f2 },
    { pos: [-7, 2, 4], rot: [0.2, 0.9, 0], scale: [7, 5, 1], hex: 0x84afe5 },
    { pos: [7, 1, 3], rot: [-0.2, -0.8, 0], scale: [7, 5, 1], hex: 0xcbd5e1 },
    { pos: [0, -6, 2], rot: [-Math.PI * 0.4, 0, 0], scale: [10, 4, 1], hex: 0x11141b },
  ];

  for (const cfg of panels) {
    const m = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ color: cfg.hex, toneMapped: false }),
    );
    m.position.set(...cfg.pos);
    m.rotation.set(...cfg.rot);
    m.scale.set(...cfg.scale);
    env.add(m);
  }
  return env;
}

export function ProjectsStage3D({
  variant,
  projectTitle = '',
  projectCategory = 'Full-Stack',
  techStack = [],
  className = 'relative h-48 w-full sm:h-52 md:h-56',
}: ProjectsStage3DProps) {
  const reducedMotion = useReducedMotionPreference();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const specRef = useRef({
    variant,
    title: projectTitle,
    category: projectCategory,
    stackKey: techStack.join('|'),
    stackCount: techStack.length,
  });
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    specRef.current = {
      variant,
      title: projectTitle,
      category: projectCategory,
      stackKey: techStack.join('|'),
      stackCount: techStack.length,
    };
  }, [variant, projectTitle, projectCategory, techStack]);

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

    const styles = getComputedStyle(document.documentElement);
    const slateInkCss = styles.getPropertyValue('--color-slate-ink').trim();
    const signalCss = styles.getPropertyValue('--color-slate-signal').trim();
    const stageCss = styles.getPropertyValue('--color-slate-stage').trim();

    const platinumCol = slateInkCss ? new Color(slateInkCss) : new Color(0xf4f4f2);
    const skyCol = signalCss ? new Color(signalCss) : new Color(0x84afe5);
    const darkMetalCol = stageCss ? new Color(stageCss) : new Color(0x11141b);
    const brushedSilverCol = new Color(0xb9c2d0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;

    const scene = new Scene();
    scene.background = darkMetalCol.clone();

    const camera = new PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.28, 6.2);
    camera.lookAt(0, -0.08, 0);

    const envScene = createSlateGalleryEnv();
    const pmrem = new PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = envTex;
    envScene.traverse((obj) => {
      const m = obj as Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material && !Array.isArray(m.material)) m.material.dispose();
    });
    pmrem.dispose();

    const keyLight = new DirectionalLight(platinumCol, 2.7);
    keyLight.position.set(4.5, 6.0, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -2.8;
    keyLight.shadow.camera.right = 2.8;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -2.8;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.bias = -0.0001;
    scene.add(keyLight);

    const rimLight = new DirectionalLight(skyCol, 2.3);
    rimLight.position.set(-5, -1.5, 3);
    scene.add(rimLight);

    const brushedNormal = createBrushedMetalNormalMap();

    const chromeMat = new MeshPhysicalMaterial({
      color: platinumCol,
      metalness: 0.9,
      roughness: 0.14,
      clearcoat: 0.9,
      normalMap: brushedNormal ?? undefined,
      normalScale: new Vector2(0.35, 0.35),
      envMapIntensity: 1.9,
    });
    const anodizedMat = new MeshPhysicalMaterial({
      color: darkMetalCol,
      metalness: 0.65,
      roughness: 0.18,
      clearcoat: 1,
      normalMap: brushedNormal ?? undefined,
      normalScale: new Vector2(0.25, 0.25),
      envMapIntensity: 1.8,
    });
    // High-HDR Emissive sapphire crystal material driving UnrealBloomPass halos
    const sapphireGlassMat = new MeshPhysicalMaterial({
      color: skyCol,
      metalness: 0.3,
      roughness: 0.1,
      iridescence: 0.85,
      iridescenceIOR: 1.36,
      emissive: skyCol,
      emissiveIntensity: 1.55,
      toneMapped: false,
      envMapIntensity: 2.0,
    });
    const pewterMat = new MeshStandardMaterial({
      color: brushedSilverCol,
      metalness: 0.82,
      roughness: 0.22,
      normalMap: brushedNormal ?? undefined,
      normalScale: new Vector2(0.35, 0.35),
      envMapIntensity: 1.7,
    });
    const wireMat = new MeshStandardMaterial({
      color: brushedSilverCol,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });

    const disposables: Array<{ dispose: () => void }> = [
      chromeMat,
      anodizedMat,
      sapphireGlassMat,
      pewterMat,
      wireMat,
    ];
    if (brushedNormal) disposables.push(brushedNormal);

    const root = new Group();
    scene.add(root);

    const baseRingGeo = new TorusGeometry(1.9, 0.015, 16, 100);
    const baseRing = new Mesh(baseRingGeo, pewterMat);
    baseRing.rotation.x = Math.PI * 0.46;
    baseRing.position.y = -1.25;
    scene.add(baseRing);
    disposables.push(baseRingGeo);

    // Live Planar Reflector Floor underneath every project sculpture
    const reflectorGeo = new CircleGeometry(2.9, 64);
    const reflector = new Reflector(reflectorGeo, {
      color: 0x151924,
      textureWidth: 512,
      textureHeight: 512,
      clipBias: 0.003,
      multisample: 0,
    });
    reflector.position.set(0, -1.46, 0);
    reflector.rotation.x = -Math.PI / 2;
    scene.add(reflector);

    const mirrorMaskTex = createMirrorFadeTexture();
    const mirrorMaskGeo = new PlaneGeometry(6.2, 6.2);
    const mirrorMaskMat = new MeshBasicMaterial({
      map: mirrorMaskTex ?? undefined,
      color: 0xffffff,
      transparent: true,
      depthWrite: false,
    });
    const mirrorMaskMesh = new Mesh(mirrorMaskGeo, mirrorMaskMat);
    mirrorMaskMesh.position.set(0, -1.45, 0);
    mirrorMaskMesh.rotation.x = -Math.PI / 2;
    scene.add(mirrorMaskMesh);

    const gpuParticles = createGpuParticleField({
      count: 160,
      bounds: [5.4, 3.2, 3.0],
      pointSize: 15,
      colorA: skyCol.getHex(),
      colorB: platinumCol.getHex(),
      intensity: 1.2,
    });
    scene.add(gpuParticles.points);

    // 1. JobPilot AI
    const jobpilotGroup = new Group();
    const slabGeo = new BoxGeometry(0.68, 1.35, 0.18);
    const railGeo = new CylinderGeometry(0.025, 0.025, 2.3, 12);
    const orbGeo = new SphereGeometry(0.14, 18, 18);
    disposables.push(slabGeo, railGeo, orbGeo);

    [-0.9, 0, 0.9].forEach((x, idx) => {
      const m = new Mesh(
        slabGeo,
        idx === 1 ? sapphireGlassMat : idx === 0 ? chromeMat : anodizedMat,
      );
      m.position.set(x, idx === 1 ? 0.16 : -0.1, (idx - 1) * 0.22);
      m.rotation.y = (idx - 1) * 0.24;
      jobpilotGroup.add(m);
    });
    const jpRail = new Mesh(railGeo, chromeMat);
    jpRail.rotation.z = Math.PI / 2;
    jpRail.position.set(0, 0.92, 0);
    const jpOrb = new Mesh(orbGeo, sapphireGlassMat);
    jpOrb.position.set(0, 0.92, 0.22);
    jobpilotGroup.add(jpRail, jpOrb);
    enableShadows(jobpilotGroup);
    root.add(jobpilotGroup);

    // 2. AI Resume Builder
    const resumeGroup = new Group();
    const sheetGeo = new BoxGeometry(1.15, 1.52, 0.06);
    const atsRingGeo = new TorusGeometry(0.56, 0.045, 20, 72);
    disposables.push(sheetGeo, atsRingGeo);

    [-0.28, 0, 0.28].forEach((offset, idx) => {
      const sheet = new Mesh(
        sheetGeo,
        idx === 2 ? sapphireGlassMat : idx === 1 ? chromeMat : anodizedMat,
      );
      sheet.position.set(offset * 0.7, offset * 0.22, -idx * 0.28);
      sheet.rotation.set(-0.08 * idx, -0.24 + idx * 0.16, -0.06 * (idx - 1));
      resumeGroup.add(sheet);
    });
    const atsRing = new Mesh(atsRingGeo, chromeMat);
    atsRing.position.set(0.76, 0.56, 0.36);
    resumeGroup.add(atsRing);
    enableShadows(resumeGroup);
    root.add(resumeGroup);

    // 3. Food Recognition & Vision AI
    const visionGroup = new Group();
    const coreGeo = new IcosahedronGeometry(0.74, 1);
    const lensRingGeo = new TorusGeometry(1.26, 0.036, 20, 88);
    const pointCount = 84;
    const pArr = new Float32Array(pointCount * 3);
    for (let i = 0; i < pointCount; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / pointCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.48 + (i % 3) * 0.1;
      pArr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pArr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pArr[i * 3 + 2] = r * Math.cos(phi);
    }
    const ptsGeo = new BufferGeometry();
    ptsGeo.setAttribute('position', new BufferAttribute(pArr, 3));
    const ptsMat = new PointsMaterial({
      color: skyCol,
      size: 0.052,
      transparent: true,
      opacity: 0.75,
    });
    disposables.push(coreGeo, lensRingGeo, ptsGeo, ptsMat);

    const visionCore = new Mesh(coreGeo, chromeMat);
    const visionCage = new Mesh(coreGeo, wireMat);
    visionCage.scale.setScalar(1.2);
    const visionRingA = new Mesh(lensRingGeo, sapphireGlassMat);
    const visionRingB = new Mesh(lensRingGeo, pewterMat);
    visionRingA.rotation.x = 0.65;
    visionRingB.rotation.y = 0.85;
    visionGroup.add(visionCore, visionCage, visionRingA, visionRingB, new Points(ptsGeo, ptsMat));
    enableShadows(visionGroup);
    root.add(visionGroup);

    // 4. FarmFresh Platform
    const farmGroup = new Group();
    const cubeGeo = new BoxGeometry(0.95, 0.95, 0.95);
    const routeRingGeo = new TorusGeometry(1.42, 0.032, 18, 84);
    disposables.push(cubeGeo, routeRingGeo);

    const fCubeA = new Mesh(cubeGeo, anodizedMat);
    const fCubeB = new Mesh(cubeGeo, sapphireGlassMat);
    fCubeB.scale.setScalar(0.68);
    fCubeB.position.set(0.68, 0.62, 0.35);
    const fRoute = new Mesh(routeRingGeo, chromeMat);
    fRoute.rotation.set(Math.PI * 0.36, 0.25, 0);
    farmGroup.add(fCubeA, fCubeB, fRoute);
    enableShadows(farmGroup);
    root.add(farmGroup);

    // 5. Personal Portfolio Preset
    const portGroup = new Group();
    const octaGeo = new OctahedronGeometry(0.94, 0);
    const gRingGeo = new TorusGeometry(1.45, 0.04, 22, 96);
    disposables.push(octaGeo, gRingGeo);

    const pCore = new Mesh(octaGeo, sapphireGlassMat);
    const pCage = new Mesh(octaGeo, wireMat);
    pCage.scale.setScalar(1.16);
    const pRingA = new Mesh(gRingGeo, chromeMat);
    const pRingB = new Mesh(gRingGeo, pewterMat);
    pRingA.rotation.set(0.5, 0.3, 0);
    pRingB.rotation.set(-0.4, 0.9, 0);
    portGroup.add(pCore, pCage, pRingA, pRingB);
    enableShadows(portGroup);
    root.add(portGroup);

    // 6. Auto-generated procedural sculpture tailored per newly added custom project
    const customGroup = new Group();
    root.add(customGroup);

    let customSpinPart: Object3D | null = null;
    let builtCustomSig = '';

    const rebuildProceduralSculpture = (
      title: string,
      category: ProjectCategory,
      stackKey: string,
      stackCount: number,
    ) => {
      disposeObjectTree(customGroup);
      customGroup.clear();
      customSpinPart = null;

      const seed = hashSeed(`${title || 'project'}:${category}:${stackKey}`);
      const tiltShift = ((seed % 100) / 100 - 0.5) * 0.45;
      const nodeCount = Math.max(2, Math.min(5, stackCount || (2 + (seed % 3))));
      const sharedNodeGeo = new SphereGeometry(0.085, 16, 16);

      if (category === 'AI / ML') {
        const neuralGeo = new IcosahedronGeometry(0.76, seed % 2 === 0 ? 1 : 0);
        const neuralMesh = new Mesh(neuralGeo, sapphireGlassMat);
        const neuralCage = new Mesh(neuralGeo, wireMat);
        neuralCage.scale.setScalar(1.18);

        const ringCount = 2 + (seed % 2);
        const orbitGeo = new TorusGeometry(1.36, 0.03, 18, 84);
        const orbitGroup = new Group();
        for (let r = 0; r < ringCount; r += 1) {
          const ring = new Mesh(orbitGeo, r % 2 === 0 ? chromeMat : pewterMat);
          ring.rotation.set(0.55 * (r + 1) + tiltShift, 0.7 * r, 0.25 * r);
          orbitGroup.add(ring);
        }
        for (let n = 0; n < nodeCount; n += 1) {
          const ang = (n / nodeCount) * Math.PI * 2;
          const node = new Mesh(sharedNodeGeo, chromeMat);
          node.position.set(Math.cos(ang) * 1.36, Math.sin(ang) * 0.42, Math.sin(ang) * 1.36);
          orbitGroup.add(node);
        }
        customSpinPart = orbitGroup;
        customGroup.add(neuralMesh, neuralCage, orbitGroup);
      } else if (category === 'Frontend') {
        const cardGeo = new BoxGeometry(1.06, 1.38, 0.06);
        const ringGeo = new TorusGeometry(1.42, 0.028, 18, 84);
        const panels = new Group();
        const cardCount = Math.min(4, Math.max(3, nodeCount));
        for (let i = 0; i < cardCount; i += 1) {
          const mat = i === cardCount - 1 ? sapphireGlassMat : i % 2 === 0 ? chromeMat : anodizedMat;
          const card = new Mesh(cardGeo, mat);
          const spread = (i - (cardCount - 1) / 2) * 0.36;
          card.position.set(spread, spread * 0.25, -i * 0.22);
          card.rotation.set(tiltShift * 0.5, spread * 0.45, spread * 0.12);
          panels.add(card);
        }
        const halo = new Mesh(ringGeo, chromeMat);
        halo.rotation.set(Math.PI * 0.38, tiltShift, 0);
        customSpinPart = halo;
        customGroup.add(panels, halo);
        sharedNodeGeo.dispose();
      } else if (category === '3D Web') {
        const polyGeo = new OctahedronGeometry(0.84, 0);
        const gimbalGeo = new TorusGeometry(1.38, 0.036, 20, 88);
        const poly = new Mesh(polyGeo, sapphireGlassMat);
        const polyWire = new Mesh(polyGeo, wireMat);
        polyWire.scale.setScalar(1.2);
        const gimbals = new Group();
        for (let k = 0; k < 3; k += 1) {
          const g = new Mesh(gimbalGeo, k === 1 ? chromeMat : pewterMat);
          g.rotation.set(0.45 * k + tiltShift, 0.85 * k, 0.3 * k);
          gimbals.add(g);
        }
        const node = new Mesh(sharedNodeGeo, sapphireGlassMat);
        node.position.set(1.38, 0, 0);
        gimbals.add(node);
        customSpinPart = gimbals;
        customGroup.add(poly, polyWire, gimbals);
      } else {
        const tiers = Math.min(4, Math.max(3, nodeCount));
        const tierGeo = new BoxGeometry(1.24, 0.24, 0.92);
        const spineGeo = new CylinderGeometry(0.038, 0.038, 1.55, 16);
        const ringGeo = new TorusGeometry(1.42, 0.026, 18, 84);
        const spine = new Mesh(spineGeo, chromeMat);
        const ring = new Mesh(ringGeo, pewterMat);
        ring.rotation.set(Math.PI * 0.42 + tiltShift, 0.3, 0);

        for (let t = 0; t < tiers; t += 1) {
          const mat = t === tiers - 1 ? sapphireGlassMat : t === 0 ? anodizedMat : chromeMat;
          const slab = new Mesh(tierGeo, mat);
          const y = (t - (tiers - 1) / 2) * 0.42;
          slab.position.set(0, y, 0);
          slab.rotation.y = t * 0.24 + tiltShift;
          customGroup.add(slab);
        }
        customSpinPart = ring;
        customGroup.add(spine, ring);
        sharedNodeGeo.dispose();
      }
      enableShadows(customGroup);
    };

    const presetGroups: Record<Exclude<ProjectPreviewVariant, 'custom'>, Group> = {
      jobpilot: jobpilotGroup,
      resumebuilder: resumeGroup,
      foodvision: visionGroup,
      farmfresh: farmGroup,
      portfolio: portGroup,
    };

    const syncActiveModel = () => {
      const { variant: curVar, title, category, stackKey, stackCount } = specRef.current;
      Object.entries(presetGroups).forEach(([key, grp]) => {
        grp.visible = key === curVar;
      });
      customGroup.visible = curVar === 'custom';

      if (curVar === 'custom') {
        const nextSig = `${title}:${category}:${stackKey}`;
        if (nextSig !== builtCustomSig) {
          builtCustomSig = nextSig;
          rebuildProceduralSculpture(title, category, stackKey, stackCount);
        }
      }
    };

    syncActiveModel();

    const initW = Math.max(container.clientWidth, 1);
    const initH = Math.max(container.clientHeight, 1);
    const pipeline = createCinematicPostPipeline({
      renderer,
      scene,
      camera,
      width: initW,
      height: initH,
      bloomStrength: 0.32,
      bloomRadius: 0.4,
      bloomThreshold: 0.85,
      maxMotionBlur: 0.48,
      shadowTint: [0.92, 0.96, 1.07],
      highlightTint: [1.02, 1.01, 0.99],
      vignette: 0.22,
    });

    const syncSize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      pipeline.resize(w, h);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    const pointer = { x: 0.15, y: 0.1 };
    const smooth = { x: 0.15, y: 0.1 };
    let prevSig = `${specRef.current.variant}:${specRef.current.title}:${specRef.current.category}:${specRef.current.stackKey}`;
    let morphScale = 1;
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
      pointer.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      pointer.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
    };

    window.addEventListener('pointermove', onMove, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!inView || document.hidden) return;

      const { variant: curVar, title, category, stackKey } = specRef.current;
      const curSig = `${curVar}:${title}:${category}:${stackKey}`;
      let morphBurst = 0;
      if (curSig !== prevSig) {
        prevSig = curSig;
        syncActiveModel();
        morphScale = 0.72;
        morphBurst = 0.75;
      }
      morphScale += (1 - morphScale) * 0.12;

      const t = (now - start) / 1000;
      if (!reducedMotion) {
        const dx = pointer.x - smooth.x;
        const dy = pointer.y - smooth.y;
        smooth.x += dx * 0.08;
        smooth.y += dy * 0.08;

        root.rotation.y = t * 0.38 + smooth.x * 0.75;
        root.rotation.x = Math.sin(t * 0.65) * 0.12 - smooth.y * 0.48;
        root.scale.setScalar(morphScale);
        baseRing.rotation.z = t * 0.25;

        jpOrb.position.x = Math.sin(t * 1.4) * 0.9;
        atsRing.rotation.y = t * 0.8;
        visionRingA.rotation.z = t * 0.5;
        visionRingB.rotation.x = -t * 0.4;
        pRingA.rotation.z = t * 0.45;
        pRingB.rotation.x = -t * 0.55;
        if (customSpinPart) {
          customSpinPart.rotation.y = t * 0.48;
          customSpinPart.rotation.z = t * 0.3;
        }

        const vel = Math.hypot(dx, dy) * 3.8 + morphBurst;
        pipeline.setMotionBlur(vel);
        gpuParticles.update(t, smooth.x, smooth.y);
      } else {
        pipeline.setMotionBlur(0);
        gpuParticles.update(0, 0, 0);
      }

      pipeline.render();
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      disposeObjectTree(customGroup);
      disposables.forEach((d) => d.dispose());
      pipeline.dispose();
      reflector.dispose();
      reflectorGeo.dispose();
      mirrorMaskGeo.dispose();
      mirrorMaskMat.dispose();
      mirrorMaskTex?.dispose();
      gpuParticles.dispose();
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
      className={className}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
