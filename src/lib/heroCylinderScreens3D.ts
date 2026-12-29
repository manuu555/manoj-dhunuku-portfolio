import {
  CanvasTexture,
  ClampToEdgeWrapping,
  DoubleSide,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type BufferGeometry,
} from 'three';

export interface CurvedScreenItem {
  mesh: Mesh<BufferGeometry, MeshBasicMaterial>;
  baseAngle: number;
}

export interface HeroCylinderRing {
  group: Group;
  update: (timeSec: number, pointerX: number, pointerY: number, revealMix: number) => void;
  dispose: () => void;
}

type ScreenPaletteKey =
  | 'ivory'
  | 'crimson'
  | 'cobalt'
  | 'mist'
  | 'terracotta'
  | 'emerald'
  | 'parchment'
  | 'indigo';

interface ScreenSpec {
  id: string;
  theme: ScreenPaletteKey;
  eyebrow: string;
  title: string;
  subtitle: string;
  tags: string[];
}

const SCREEN_SPECS: ScreenSpec[] = [
  {
    id: 'ivory-fe',
    theme: 'ivory',
    eyebrow: '01 · UI ENGINEERING',
    title: 'Learning Out Loud',
    subtitle: 'React.js, TypeScript & accessible component systems',
    tags: ['HTML5', 'CSS3', 'TypeScript', 'Motion'],
  },
  {
    id: 'crimson-ai',
    theme: 'crimson',
    eyebrow: '02 · APPLIED AI',
    title: 'Intelligent Tools',
    subtitle: 'Workflow automation & calm interfaces built for clarity',
    tags: ['Python', 'LLMs', 'JobPilot AI'],
  },
  {
    id: 'cobalt-3d',
    theme: 'cobalt',
    eyebrow: '03 · 3D WEBGL',
    title: 'PORTFOLIO',
    subtitle: 'Real-time shaders, reflections, shadows & GPU particles',
    tags: ['Three.js', 'GLSL', 'Post-FX'],
  },
  {
    id: 'mist-be',
    theme: 'mist',
    eyebrow: '04 · BACKEND SYSTEMS',
    title: 'API Architecture',
    subtitle: 'Scalable Node.js services, REST endpoints & validation',
    tags: ['Node.js', 'Python', 'REST APIs'],
  },
  {
    id: 'terra-craft',
    theme: 'terracotta',
    eyebrow: '05 · ENGINEERING ETHOS',
    title: 'BUILT FOR CLARITY',
    subtitle: 'Clean frontend rhythm backed by solid data engineering',
    tags: ['Full-Stack', 'Architecture'],
  },
  {
    id: 'emerald-db',
    theme: 'emerald',
    eyebrow: '06 · DATA PLATFORMS',
    title: 'Structured & NoSQL',
    subtitle: 'Relational schemas, indexing & fast document lookups',
    tags: ['SQL', 'MongoDB', 'Modeling'],
  },
  {
    id: 'parchment-ship',
    theme: 'parchment',
    eyebrow: '07 · FULL-STACK FLOW',
    title: 'End-to-End Ship',
    subtitle: 'From responsive UI pixels down to database persistence',
    tags: ['React', 'Node', 'Vite'],
  },
  {
    id: 'indigo-tools',
    theme: 'indigo',
    eyebrow: '08 · DAILY TOOLKIT',
    title: 'Craft & Discipline',
    subtitle: 'Git workflows, clean codebases & predictable shipping',
    tags: ['Git', 'GitHub', 'VS Code'],
  },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createScreenTexture(spec: ScreenSpec): CanvasTexture {
  const w = 1024;
  const h = 580;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const paletteMap: Record<
    ScreenPaletteKey,
    {
      bgA: string;
      bgB: string;
      ink: string;
      muted: string;
      accent: string;
      card: string;
      border: string;
    }
  > = {
    ivory: {
      bgA: '#f4f0e8',
      bgB: '#e8e2d5',
      ink: '#12151f',
      muted: '#5c6270',
      accent: '#2f66b8',
      card: 'rgba(255,255,255,0.78)',
      border: 'rgba(18,21,31,0.12)',
    },
    crimson: {
      bgA: '#d42c24',
      bgB: '#891712',
      ink: '#fff8f6',
      muted: 'rgba(255,246,243,0.8)',
      accent: '#ffd8d0',
      card: 'rgba(65,10,8,0.28)',
      border: 'rgba(255,255,255,0.22)',
    },
    cobalt: {
      bgA: '#2c64bd',
      bgB: '#1b438c',
      ink: '#f7faff',
      muted: '#c4dbfa',
      accent: '#9fc8ff',
      card: 'rgba(255,255,255,0.11)',
      border: 'rgba(255,255,255,0.22)',
    },
    mist: {
      bgA: '#e0eaf8',
      bgB: '#ccdbf2',
      ink: '#101d35',
      muted: '#485b7a',
      accent: '#255bb5',
      card: 'rgba(255,255,255,0.76)',
      border: 'rgba(16,29,53,0.13)',
    },
    terracotta: {
      bgA: '#d2583c',
      bgB: '#93301b',
      ink: '#fff9f4',
      muted: 'rgba(255,242,232,0.82)',
      accent: '#ffe2b8',
      card: 'rgba(64,20,10,0.26)',
      border: 'rgba(255,255,255,0.2)',
    },
    emerald: {
      bgA: '#197062',
      bgB: '#114a41',
      ink: '#f4fbf8',
      muted: '#bce7dc',
      accent: '#8cf0d9',
      card: 'rgba(8,46,40,0.32)',
      border: 'rgba(255,255,255,0.18)',
    },
    parchment: {
      bgA: '#f0e7d8',
      bgB: '#e3d5be',
      ink: '#1f1912',
      muted: '#615342',
      accent: '#8c5a2b',
      card: 'rgba(255,252,247,0.76)',
      border: 'rgba(31,25,18,0.12)',
    },
    indigo: {
      bgA: '#3d4fad',
      bgB: '#263278',
      ink: '#f5f7ff',
      muted: '#c5cff8',
      accent: '#a3c4f1',
      card: 'rgba(255,255,255,0.1)',
      border: 'rgba(255,255,255,0.2)',
    },
  };

  const p = paletteMap[spec.theme];
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, p.bgA);
  bgGrad.addColorStop(1, p.bgB);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural lighting sheen
  const spotGrad = ctx.createRadialGradient(w * 0.5, h * 0.25, 20, w * 0.5, h * 0.45, w * 0.72);
  spotGrad.addColorStop(0, 'rgba(255,255,255,0.18)');
  spotGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 0, w, h);

  // Thin crisp frame border
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  // Top eyebrow line
  ctx.fillStyle = p.accent;
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'top';
  ctx.fillText(spec.eyebrow, 60, 52);

  // Right miniature badge
  drawRoundedRect(ctx, w - 168, 48, 108, 32, 16);
  ctx.fillStyle = p.card;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (spec.theme === 'cobalt') {
    const beamGrad = ctx.createRadialGradient(w * 0.5, h * 0.52, 12, w * 0.5, h * 0.52, 310);
    beamGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
    beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = p.ink;
    ctx.font = '700 84px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(spec.title, w * 0.5, 224);
    ctx.font = '400 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = p.muted;
    ctx.fillText(spec.subtitle, w * 0.5, 336);
    ctx.textAlign = 'left';
  } else if (spec.theme === 'ivory' || spec.theme === 'mist' || spec.theme === 'parchment') {
    drawRoundedRect(ctx, 60, 118, 336, 320, 18);
    ctx.fillStyle = p.card;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.stroke();

    ctx.fillStyle = p.accent;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.arc(228, 228, 48, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(ctx, 160, 290, 136, 116, 26);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = p.ink;
    ctx.font = '700 50px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(spec.title, 434, 154);

    ctx.fillStyle = p.muted;
    ctx.font = '400 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(spec.subtitle, 434, 226, 512);

    drawRoundedRect(ctx, 434, 296, 240, 132, 16);
    ctx.fillStyle = p.card;
    ctx.fill();
    drawRoundedRect(ctx, 698, 296, 248, 132, 16);
    ctx.fill();
  } else {
    ctx.fillStyle = p.ink;
    ctx.font = '600 60px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(spec.title, 60, 138);

    ctx.fillStyle = p.muted;
    ctx.font = '400 27px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(spec.subtitle, 60, 218, w - 120);

    drawRoundedRect(ctx, 60, 290, w - 120, 164, 20);
    ctx.fillStyle = p.card;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.stroke();

    const barW = 196;
    for (let i = 0; i < 4; i += 1) {
      drawRoundedRect(ctx, 92 + i * (barW + 24), 328, barW, 88, 12);
      ctx.fillStyle = i === 2 ? p.accent : p.border;
      ctx.globalAlpha = i === 2 ? 0.55 : 0.72;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  let tagX = 60;
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  for (const tag of spec.tags) {
    const tw = ctx.measureText(tag).width + 36;
    drawRoundedRect(ctx, tagX, 490, tw, 44, 22);
    ctx.fillStyle = p.card;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = p.ink;
    ctx.fillText(tag, tagX + 18, 502);
    tagX += tw + 16;
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.wrapS = ClampToEdgeWrapping;
  tex.wrapT = ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createCurvedArcGeometry(
  radius: number,
  widthArcRad: number,
  height: number,
  segW = 24,
): PlaneGeometry {
  const geo = new PlaneGeometry(1, height, segW, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const u = pos.getX(i);
    const y = pos.getY(i);
    const theta = u * widthArcRad;
    const cx = Math.sin(theta) * radius;
    const cz = radius - Math.cos(theta) * radius;
    pos.setXYZ(i, cx, y, cz);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createHeroCylinderRing(radius = 4.5, screenHeight = 1.62): HeroCylinderRing {
  const group = new Group();
  group.position.set(0, 0.72, 1.55);

  const sharedGeo = createCurvedArcGeometry(radius, 0.56, screenHeight, 24);
  const disposables: Array<{ dispose: () => void }> = [sharedGeo];
  const screens: CurvedScreenItem[] = [];

  SCREEN_SPECS.forEach((spec, idx) => {
    const tex = createScreenTexture(spec);
    const mat = new MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: DoubleSide,
    });
    const mesh = new Mesh(sharedGeo, mat);
    mesh.renderOrder = -1;
    group.add(mesh);

    disposables.push(tex, mat);
    screens.push({
      mesh,
      baseAngle: (idx / SCREEN_SPECS.length) * Math.PI * 2,
    });
  });

  const update = (timeSec: number, pointerX: number, pointerY: number, revealMix: number) => {
    const spin = timeSec * 0.15 + pointerX * 0.28;
    group.rotation.x = pointerY * 0.04;

    for (const item of screens) {
      const a = item.baseAngle + spin;
      const sinA = Math.sin(a);
      const cosA = Math.cos(a);

      item.mesh.position.x = sinA * radius;
      item.mesh.position.z = -cosA * radius;
      item.mesh.position.y = Math.sin(a * 2.0) * 0.025;
      item.mesh.rotation.y = -a;

      const arcVis = Math.max(0, Math.min(1, (cosA + 0.22) / 0.48));
      const wingDim = 0.76 + (1 - Math.min(1, Math.abs(sinA))) * 0.22;
      item.mesh.material.opacity = arcVis * wingDim * revealMix;
      item.mesh.visible = arcVis > 0.01;
    }
  };

  const dispose = () => {
    for (const d of disposables) d.dispose();
  };

  return { group, update, dispose };
}
