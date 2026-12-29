import {
  BoxGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  RepeatWrapping,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Material,
  type Texture,
} from 'three';

export type ExhibitId = 'frontend' | 'backend' | 'database' | 'tools';

export interface MuseumExhibitHandles {
  groups: Record<ExhibitId, Group>;
  disposables: Array<BufferGeometry | Material | Texture>;
  animate: (active: ExhibitId, t: number, skillIndex: number) => void;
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
    const shift = Math.round(Math.sin(y * 0.45) * 18 + Math.cos(y * 1.1) * 10);
    ctx.fillStyle = `rgb(128, ${128 + shift}, 255)`;
    ctx.fillRect(0, y, size, 1);
  }
  for (let i = 0; i < 16; i += 1) {
    const y = (i * size) / 16;
    ctx.fillStyle = 'rgb(128, 178, 255)';
    ctx.fillRect(0, y, size, 2);
  }

  const tex = new CanvasTexture(canvas);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

function createPerforatedRuneAlphaMap(): CanvasTexture | null {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const c = size * 0.5;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  // Outer brass calibration ring with crisp precision cutout ticks
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(c, c, c - 10, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(c, c, c * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const r0 = i % 3 === 0 ? c * 0.74 : c * 0.82;
    const r1 = c - 14;
    ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
    ctx.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
    ctx.stroke();
  }

  const tex = new CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function enableGroupShadows(group: Group) {
  group.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
}

export function buildMuseumExhibits(): MuseumExhibitHandles {
  const disposables: Array<BufferGeometry | Material | Texture> = [];
  const trackGeo = <T extends BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends Texture>(t: T | null): T | null => {
    if (!t) return null;
    disposables.push(t);
    return t;
  };

  const metalNormal = trackTex(createBrushedMetalNormalMap());
  const runeAlpha = trackTex(createPerforatedRuneAlphaMap());

  const brassMat = trackMat(
    new MeshStandardMaterial({
      color: 0xc2cfe0,
      metalness: 0.92,
      roughness: 0.18,
      normalMap: metalNormal,
      normalScale: new Vector2(0.45, 0.45),
    }),
  );

  // HDR Emissive Sapphire Core picked up cleanly by UnrealBloomPass
  const brightBrassMat = trackMat(
    new MeshStandardMaterial({
      color: 0x84afe5,
      metalness: 0.72,
      roughness: 0.14,
      emissive: new Color(0x4f88d8),
      emissiveIntensity: 1.55,
      toneMapped: false,
    }),
  );

  const obsidianMat = trackMat(
    new MeshPhysicalMaterial({
      color: 0x0b0e15,
      metalness: 0.48,
      roughness: 0.16,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
      normalMap: metalNormal,
      normalScale: new Vector2(0.32, 0.32),
    }),
  );

  const pearlGlassMat = trackMat(
    new MeshPhysicalMaterial({
      color: 0xf4f6fa,
      metalness: 0.18,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
  );

  // HDR Emissive Telemetry Cyan Filament matching Hero shader
  const cyanGemMat = trackMat(
    new MeshStandardMaterial({
      color: 0x22d3ee,
      metalness: 0.45,
      roughness: 0.15,
      emissive: new Color(0x02d2e3),
      emissiveIntensity: 1.75,
      toneMapped: false,
    }),
  );

  // Alpha-cutout shadow-casting precision titanium-sapphire calibration disc
  const runeRingMat = trackMat(
    new MeshStandardMaterial({
      color: 0x84afe5,
      alphaMap: runeAlpha,
      alphaTest: 0.4,
      transparent: true,
      side: DoubleSide,
      metalness: 0.88,
      roughness: 0.22,
      emissive: new Color(0x2f66b8),
      emissiveIntensity: 0.55,
    }),
  );

  const calibrationDiskGeo = trackGeo(new RingGeometry(0.95, 1.38, 64));

  // 1. FRONTEND — Brass Astrolabe, Alpha Rune Plate & HDR Core
  const frontend = new Group();
  const fRingOuter = new Mesh(trackGeo(new TorusGeometry(1.18, 0.04, 18, 80)), brassMat);
  const fRingMid = new Mesh(trackGeo(new TorusGeometry(0.92, 0.032, 16, 72)), brightBrassMat);
  fRingMid.rotation.set(Math.PI * 0.34, Math.PI * 0.18, 0);
  const fRingInner = new Mesh(trackGeo(new TorusGeometry(0.68, 0.024, 14, 64)), brassMat);
  fRingInner.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0);
  const fPrism = new Mesh(trackGeo(new OctahedronGeometry(0.42, 0)), obsidianMat);
  const fCoreGlow = new Mesh(trackGeo(new IcosahedronGeometry(0.24, 1)), brightBrassMat);
  const fRunePlate = new Mesh(calibrationDiskGeo, runeRingMat);
  fRunePlate.rotation.x = Math.PI * 0.5;
  fRunePlate.position.y = -0.92;
  frontend.add(fRingOuter, fRingMid, fRingInner, fPrism, fCoreGlow, fRunePlate);

  const fNodeGeo = trackGeo(new SphereGeometry(0.08, 16, 16));
  const fNodes: Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const angle = (i * Math.PI) / 2;
    const node = new Mesh(fNodeGeo, i % 2 === 0 ? pearlGlassMat : cyanGemMat);
    node.position.set(Math.cos(angle) * 1.18, Math.sin(angle) * 1.18, 0);
    fRingOuter.add(node);
    fNodes.push(node);
  }
  enableGroupShadows(frontend);

  // 2. BACKEND — Precision Turbine Engine & Radial HDR Impellers
  const backend = new Group();
  const bSpindle = new Mesh(trackGeo(new CylinderGeometry(0.28, 0.34, 1.48, 24)), obsidianMat);
  const bCapTop = new Mesh(trackGeo(new CylinderGeometry(0.36, 0.36, 0.1, 24)), brassMat);
  bCapTop.position.y = 0.72;
  const bCapBot = bCapTop.clone();
  bCapBot.position.y = -0.72;
  const bRotor = new Group();
  const bFinGeo = trackGeo(new BoxGeometry(0.72, 0.16, 0.055));
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const fin = new Mesh(bFinGeo, i % 2 === 0 ? brassMat : brightBrassMat);
    fin.position.set(Math.cos(angle) * 0.56, 0, Math.sin(angle) * 0.56);
    fin.rotation.y = -angle;
    fin.rotation.x = 0.42;
    bRotor.add(fin);
  }
  const bHalo = new Mesh(trackGeo(new TorusGeometry(1.16, 0.028, 14, 72)), cyanGemMat);
  bHalo.rotation.x = Math.PI * 0.44;
  const bRunePlate = new Mesh(calibrationDiskGeo, runeRingMat);
  bRunePlate.rotation.x = Math.PI * 0.5;
  bRunePlate.position.y = -0.94;
  backend.add(bSpindle, bCapTop, bCapBot, bRotor, bHalo, bRunePlate);
  enableGroupShadows(backend);

  // 3. DATABASE — Stepped Monolith Obelisk & HDR Contained Relic Shards
  const database = new Group();
  const dPlinth = new Mesh(trackGeo(new CylinderGeometry(0.86, 0.96, 0.16, 4)), obsidianMat);
  dPlinth.position.y = -0.72;
  dPlinth.rotation.y = Math.PI * 0.25;
  const dCollar = new Mesh(trackGeo(new CylinderGeometry(0.72, 0.8, 0.1, 4)), brassMat);
  dCollar.position.y = -0.58;
  dCollar.rotation.y = Math.PI * 0.25;
  const dPyramid = new Mesh(trackGeo(new ConeGeometry(0.62, 1.32, 4)), obsidianMat);
  dPyramid.position.y = 0.18;
  dPyramid.rotation.y = Math.PI * 0.25;
  const dApex = new Mesh(trackGeo(new OctahedronGeometry(0.24, 0)), brightBrassMat);
  dApex.position.y = 1.04;
  const dOrbit = new Mesh(trackGeo(new TorusGeometry(1.06, 0.025, 14, 64)), brassMat);
  dOrbit.rotation.set(Math.PI * 0.38, -Math.PI * 0.2, 0);
  const dRunePlate = new Mesh(calibrationDiskGeo, runeRingMat);
  dRunePlate.rotation.x = Math.PI * 0.5;
  dRunePlate.position.y = -0.94;
  database.add(dPlinth, dCollar, dPyramid, dApex, dOrbit, dRunePlate);

  const dShardGeo = trackGeo(new DodecahedronGeometry(0.11, 0));
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI * 2) / 3;
    const shard = new Mesh(dShardGeo, cyanGemMat);
    shard.position.set(Math.cos(a) * 1.06, Math.sin(a) * 1.06, 0);
    dOrbit.add(shard);
  }
  enableGroupShadows(database);

  // 4. TOOLS & AI — Winged Celestial Compass Emblem + Emissive Core
  const tools = new Group();
  const tBody = new Mesh(trackGeo(new OctahedronGeometry(0.46, 1)), obsidianMat);
  tBody.scale.set(0.78, 1.18, 0.62);
  const tSpine = new Mesh(trackGeo(new TorusGeometry(0.42, 0.042, 16, 48)), brightBrassMat);
  tSpine.rotation.y = Math.PI * 0.5;
  const tGem = new Mesh(trackGeo(new OctahedronGeometry(0.22, 0)), cyanGemMat);
  tGem.position.z = 0.36;

  const wingGeo = trackGeo(new BoxGeometry(0.88, 0.22, 0.04));
  const wingTipGeo = trackGeo(new BoxGeometry(0.68, 0.14, 0.035));

  const leftWing = new Group();
  const lwMain = new Mesh(wingGeo, brassMat);
  lwMain.position.set(-0.74, 0.14, 0);
  lwMain.rotation.z = 0.22;
  const lwSub = new Mesh(wingTipGeo, brightBrassMat);
  lwSub.position.set(-0.66, -0.1, -0.04);
  lwSub.rotation.z = -0.12;
  leftWing.add(lwMain, lwSub);

  const rightWing = new Group();
  const rwMain = new Mesh(wingGeo, brassMat);
  rwMain.position.set(0.74, 0.14, 0);
  rwMain.rotation.z = -0.22;
  const rwSub = new Mesh(wingTipGeo, brightBrassMat);
  rwSub.position.set(0.66, -0.1, -0.04);
  rwSub.rotation.z = 0.12;
  rightWing.add(rwMain, rwSub);

  const tCrown = new Mesh(trackGeo(new TorusGeometry(0.32, 0.025, 14, 48)), brassMat);
  tCrown.position.y = 0.86;
  const tRunePlate = new Mesh(calibrationDiskGeo, runeRingMat);
  tRunePlate.rotation.x = Math.PI * 0.5;
  tRunePlate.position.y = -0.94;
  tools.add(tBody, tSpine, tGem, leftWing, rightWing, tCrown, tRunePlate);
  enableGroupShadows(tools);

  const animate = (active: ExhibitId, t: number, skillIndex: number) => {
    const phaseShift = skillIndex * 0.35;
    if (active === 'frontend') {
      fRingOuter.rotation.z = t * 0.32 + phaseShift;
      fRingMid.rotation.y = t * 0.48;
      fRingInner.rotation.x = t * 0.55;
      fPrism.rotation.y = -t * 0.45;
      fCoreGlow.rotation.z = t * 0.6;
      fRunePlate.rotation.z = -t * 0.22;
      fNodes.forEach((n, idx) => {
        n.scale.setScalar(idx === skillIndex % fNodes.length ? 1.35 : 0.92);
      });
    } else if (active === 'backend') {
      bRotor.rotation.y = t * 0.82 + phaseShift;
      bHalo.rotation.z = -t * 0.35;
      bRunePlate.rotation.z = -t * 0.26;
    } else if (active === 'database') {
      dApex.position.y = 1.04 + Math.sin(t * 2.2) * 0.08;
      dApex.rotation.y = t * 0.9;
      dOrbit.rotation.z = t * 0.4 + phaseShift;
      dRunePlate.rotation.z = t * 0.2;
    } else {
      const flap = Math.sin(t * 2.1) * 0.08;
      leftWing.rotation.z = flap;
      rightWing.rotation.z = -flap;
      tCrown.rotation.y = t * 0.65;
      tGem.rotation.y = t * 0.9 + phaseShift;
      tRunePlate.rotation.z = -t * 0.22;
    }
  };

  return {
    groups: { frontend, backend, database, tools },
    disposables,
    animate,
  };
}
