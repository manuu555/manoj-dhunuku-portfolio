import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function normalizeToUVOnly(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const nonIndexed = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  nonIndexed.computeVertexNormals();
  for (const attr of Object.keys(nonIndexed.attributes)) {
    if (attr !== 'position' && attr !== 'normal' && attr !== 'uv') {
      nonIndexed.deleteAttribute(attr);
    }
  }
  return nonIndexed;
}

/**
 * Generates high-resolution procedural PBR maps (BaseColor, Normal, Roughness, Metalness)
 * divided into two atlas bands:
 *   u in [0.00, 0.74] -> Carbon-weave obsidian racing shell + emerald/cyan/white aero livery
 *   u in [0.75, 1.00] -> Glossy dark chrome iridescent visor & titanium hinge pivots
 */
function createHelmetTextures() {
  const size = 1024;

  const mapCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  const metalCanvas = document.createElement('canvas');
  const normCanvas = document.createElement('canvas');
  const emissiveCanvas = document.createElement('canvas');
  mapCanvas.width = roughCanvas.width = metalCanvas.width = normCanvas.width = emissiveCanvas.width = size;
  mapCanvas.height = roughCanvas.height = metalCanvas.height = normCanvas.height = emissiveCanvas.height = size;

  const mCtx = mapCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;
  const meCtx = metalCanvas.getContext('2d')!;
  const nCtx = normCanvas.getContext('2d')!;
  const eCtx = emissiveCanvas.getContext('2d')!;

  const shellEnd = Math.floor(size * 0.74);

  // Shell base: deep satin obsidian
  mCtx.fillStyle = '#141917';
  mCtx.fillRect(0, 0, shellEnd, size);

  // Twill carbon weave texture in shell area
  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < shellEnd; x += 8) {
      const parity = ((x + y) / 8) % 2 === 0;
      mCtx.fillStyle = parity ? '#1b2220' : '#0f1312';
      mCtx.fillRect(x, y, 4, 4);
      mCtx.fillStyle = parity ? '#111614' : '#1d2622';
      mCtx.fillRect(x + 4, y + 4, 4, 4);
    }
  }

  // Aero metallic racing bands across the shell
  const grad = mCtx.createLinearGradient(0, 0, shellEnd, size);
  grad.addColorStop(0, '#02d2e3');
  grad.addColorStop(0.45, '#00e5a0');
  grad.addColorStop(1, '#9affd8');

  // Crown accent stripe (v mapped near top & back)
  mCtx.fillStyle = '#f5f7f5';
  mCtx.fillRect(0, 88, shellEnd, 18);
  mCtx.fillStyle = grad;
  mCtx.fillRect(0, 112, shellEnd, 26);

  // Side cheek aero chevrons
  mCtx.fillStyle = grad;
  mCtx.beginPath();
  mCtx.moveTo(40, 560);
  mCtx.lineTo(shellEnd - 40, 490);
  mCtx.lineTo(shellEnd - 40, 534);
  mCtx.lineTo(40, 608);
  mCtx.closePath();
  mCtx.fill();

  mCtx.fillStyle = '#eef2f3';
  mCtx.beginPath();
  mCtx.moveTo(40, 622);
  mCtx.lineTo(shellEnd - 60, 558);
  mCtx.lineTo(shellEnd - 60, 580);
  mCtx.lineTo(40, 644);
  mCtx.closePath();
  mCtx.fill();

  // Chin bar emblem badge ("DM 012")
  mCtx.fillStyle = '#090c0b';
  mCtx.fillRect(shellEnd * 0.36, 760, shellEnd * 0.28, 72);
  mCtx.strokeStyle = '#00e5a0';
  mCtx.lineWidth = 4;
  mCtx.strokeRect(shellEnd * 0.36, 760, shellEnd * 0.28, 72);
  mCtx.fillStyle = '#f5f7f5';
  mCtx.font = 'bold 34px sans-serif';
  mCtx.textAlign = 'center';
  mCtx.textBaseline = 'middle';
  mCtx.fillText('DM · 012', shellEnd * 0.5, 796);

  // Visor band (u in [0.75, 1.0]): deep iridescent cyan-emerald mirrored dark shield
  const vGrad = mCtx.createLinearGradient(shellEnd, 0, size, size);
  vGrad.addColorStop(0, '#071c22');
  vGrad.addColorStop(0.35, '#0c2d31');
  vGrad.addColorStop(0.6, '#05151a');
  vGrad.addColorStop(1, '#0d3632');
  mCtx.fillStyle = vGrad;
  mCtx.fillRect(shellEnd, 0, size - shellEnd, size);

  // Sun-strip banner along top of visor
  mCtx.fillStyle = '#090d0c';
  mCtx.fillRect(shellEnd, 0, size - shellEnd, Math.floor(size * 0.26));
  mCtx.fillStyle = '#00e5a0';
  mCtx.fillRect(shellEnd, Math.floor(size * 0.24), size - shellEnd, 10);

  // Roughness map: shell satin-lacquer (~0.26), visor mirror (~0.07)
  rCtx.fillStyle = '#444444';
  rCtx.fillRect(0, 0, shellEnd, size);
  rCtx.fillStyle = '#222222';
  rCtx.fillRect(0, 112, shellEnd, 26);
  rCtx.fillStyle = '#121212';
  rCtx.fillRect(shellEnd, 0, size - shellEnd, size);

  // Metalness map: carbon (~0.35), painted metallic stripes (~0.8), visor chrome (~0.92)
  meCtx.fillStyle = '#585858';
  meCtx.fillRect(0, 0, shellEnd, size);
  meCtx.fillStyle = '#c8c8c8';
  meCtx.fillRect(0, 112, shellEnd, 26);
  meCtx.fillStyle = '#e8e8e8';
  meCtx.fillRect(shellEnd, 0, size - shellEnd, size);

  // Normal map: subtle panel seams & weave relief
  nCtx.fillStyle = 'rgb(128, 128, 255)';
  nCtx.fillRect(0, 0, size, size);
  nCtx.strokeStyle = 'rgb(128, 175, 255)';
  nCtx.lineWidth = 4;
  nCtx.beginPath();
  nCtx.moveTo(0, 480);
  nCtx.lineTo(shellEnd, 480);
  nCtx.moveTo(0, 720);
  nCtx.lineTo(shellEnd, 720);
  nCtx.stroke();

  // Emissive map: glowing aerospace crown pinstripe, chin badge rim & visor brow filament
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#6ad4ff';
  eCtx.fillRect(0, 114, shellEnd, 10);
  eCtx.strokeStyle = '#84afe5';
  eCtx.lineWidth = 6;
  eCtx.strokeRect(shellEnd * 0.36, 760, shellEnd * 0.28, 72);
  eCtx.fillStyle = '#02d2e3';
  eCtx.fillRect(shellEnd, Math.floor(size * 0.24), size - shellEnd, 10);

  const wrap = (c: HTMLCanvasElement, srgb = false) => {
    const tex = new THREE.CanvasTexture(c);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: wrap(mapCanvas, true),
    roughnessMap: wrap(roughCanvas),
    metalnessMap: wrap(metalCanvas),
    normalMap: wrap(normCanvas),
    emissiveMap: wrap(emissiveCanvas, true),
  };
}

/**
 * Sculpts a full-face F1/motorsport aerodynamic helmet (shell + jaw + recessed visor
 * + rear aero spoiler + top air scoop + chin intake) merged cleanly into one Mesh.
 */
export function createSculptedHelmet(): THREE.Group {
  // 1. Main Cranial Dome + Jaw Chin-Bar sculpted from high-density sphere
  const shellGeo = new THREE.SphereGeometry(1, 64, 48);
  // Put UV seam at the rear (-Z) so u=0.5 faces dead front (+Z) cleanly and symmetrically
  shellGeo.rotateY(-Math.PI / 2);
  const pos = shellGeo.attributes.position;
  const uv = shellGeo.attributes.uv;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const x = v.x;
    const y = v.y;
    const z = v.z;

    const az = Math.atan2(x, z); // 0 is dead front (+Z)

    // Base oval cranial form
    let nx = x * 0.90;
    let ny = y * 1.06;
    let nz = z * 1.04;

    // Aero teardrop back extension (neck & rear crest)
    if (z < 0) {
      nz *= 1.14;
      if (y > 0.15) {
        nz -= 0.08 * Math.exp(-Math.pow((y - 0.4) * 3, 2)) * Math.exp(-x * x * 4);
      }
    }

    // Lower chin bar thrust forward & sleek taper around jaw
    if (y < -0.1) {
      const lower = Math.min(1, (-0.1 - y) / 0.85);
      if (z > -0.1) {
        nz += lower * 0.16 * Math.cos(Math.min(Math.PI / 2, Math.abs(az)));
      }
      // Subtle jaw taper
      nx *= 1 - lower * 0.12;
    }

    // Smooth flat neck-collar cut on base
    if (ny < -0.92) {
      ny = -0.92 + (ny + 0.92) * 0.25;
    }

    // Visor recess cavity in front viewport (-0.14 < y < +0.28, |az| < 0.92)
    const inVisorY = y > -0.18 && y < 0.30;
    const inVisorAz = Math.abs(az) < 0.96 && z > 0.25;
    if (inVisorY && inVisorAz) {
      const wy = Math.min(1, Math.min((y + 0.18) / 0.08, (0.30 - y) / 0.08));
      const wa = Math.min(1, (0.96 - Math.abs(az)) / 0.14);
      const recess = wy * wa * 0.075;
      nz -= recess;
    }

    pos.setXYZ(i, nx, ny, nz);

    // Map shell UVs strictly to [0.02, 0.72]
    const uOrig = uv.getX(i);
    const vOrig = uv.getY(i);
    uv.setXY(i, 0.02 + uOrig * 0.70, vOrig);
  }

  // 2. Curved Iridescent Polycarbonate Visor Shield wrapping across front port
  const visorPhiStart = Math.PI * 0.5 - 0.94;
  const visorPhiLength = 1.88;
  const visorGeo = new THREE.CylinderGeometry(
    1.03,
    1.05,
    0.48,
    48,
    10,
    true,
    -visorPhiLength / 2,
    visorPhiLength,
  );
  // Rotate cylinder seam to point +Z
  visorGeo.rotateY(0);
  const vPos = visorGeo.attributes.position;
  const vUv = visorGeo.attributes.uv;
  for (let i = 0; i < vPos.count; i++) {
    const vx = vPos.getX(i);
    const vy = vPos.getY(i);
    const vz = vPos.getZ(i);
    // Curve visor smoothly inward around eye port
    const domeFactor = 1 - Math.pow(vy / 0.26, 2) * 0.05;
    vPos.setXYZ(
      i,
      vx * 0.89 * domeFactor,
      vy + 0.05,
      vz * 1.01 + 0.06 * (1 - Math.abs(vx)),
    );
    // Map visor UVs strictly into right quadrant [0.76, 0.98]
    vUv.setXY(i, 0.76 + vUv.getX(i) * 0.22, vUv.getY(i));
  }
  void visorPhiStart;

  // 3. Top Aero Intake Scoop & Rear Spoiler Wing
  const scoopGeo = new THREE.BoxGeometry(0.24, 0.09, 0.62, 6, 2, 12);
  const sPos = scoopGeo.attributes.position;
  const sUv = scoopGeo.attributes.uv;
  for (let i = 0; i < sPos.count; i++) {
    const sx = sPos.getX(i);
    const sy = sPos.getY(i);
    const sz = sPos.getZ(i);
    const archY = 0.98 - sz * sz * 0.48;
    const taperW = 1 - Math.max(0, sz) * 0.35;
    sPos.setXYZ(i, sx * taperW, sy + archY, sz - 0.14);
    sUv.setXY(i, 0.1 + sUv.getX(i) * 0.4, 0.15 + sUv.getY(i) * 0.1);
  }

  const spoilerGeo = new THREE.BoxGeometry(0.86, 0.06, 0.26, 10, 2, 4);
  const spPos = spoilerGeo.attributes.position;
  const spUv = spoilerGeo.attributes.uv;
  for (let i = 0; i < spPos.count; i++) {
    const sx = spPos.getX(i);
    const sy = spPos.getY(i);
    const sz = spPos.getZ(i);
    spPos.setXYZ(i, sx, sy + 0.62 + sx * sx * 0.12 - sz * 0.25, sz - 1.02);
    spUv.setXY(i, 0.1 + spUv.getX(i) * 0.5, 0.18 + spUv.getY(i) * 0.12);
  }

  // 4. Side Visor Pivot Discs
  const leftPivot = new THREE.CylinderGeometry(0.085, 0.085, 0.04, 24);
  leftPivot.rotateZ(Math.PI / 2);
  leftPivot.translate(-0.88, 0.06, 0.24);
  const lpUv = leftPivot.attributes.uv;
  for (let i = 0; i < lpUv.count; i++) {
    lpUv.setXY(i, 0.78 + lpUv.getX(i) * 0.15, 0.5 + lpUv.getY(i) * 0.3);
  }

  const rightPivot = new THREE.CylinderGeometry(0.085, 0.085, 0.04, 24);
  rightPivot.rotateZ(Math.PI / 2);
  rightPivot.translate(0.88, 0.06, 0.24);
  const rpUv = rightPivot.attributes.uv;
  for (let i = 0; i < rpUv.count; i++) {
    rpUv.setXY(i, 0.78 + rpUv.getX(i) * 0.15, 0.5 + rpUv.getY(i) * 0.3);
  }

  const parts = [shellGeo, visorGeo, scoopGeo, spoilerGeo, leftPivot, rightPivot].map(
    normalizeToUVOnly,
  );
  const merged = mergeGeometries(parts, false);
  for (const g of [shellGeo, visorGeo, scoopGeo, spoilerGeo, leftPivot, rightPivot, ...parts]) {
    g.dispose();
  }

  const textures = createHelmetTextures();
  const material = new THREE.MeshStandardMaterial({
    map: textures.map,
    normalMap: textures.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.roughnessMap,
    metalnessMap: textures.metalnessMap,
    emissiveMap: textures.emissiveMap,
    emissive: new THREE.Color('#84afe5'),
    emissiveIntensity: 1.45,
    metalness: 0.78,
    roughness: 0.82,
  });

  const mesh = new THREE.Mesh(merged!, material);
  mesh.name = 'SculptedF1Helmet';
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const group = new THREE.Group();
  group.add(mesh);
  return group;
}
