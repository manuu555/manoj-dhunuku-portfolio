interface Pt {
  x: number;
  y: number;
}

interface BranchStroke {
  pts: Pt[];
  baseWidth: number;
  intensity: number;
  triggerY: number;
}

export interface FractalThunderboltCurtain {
  width: number;
  height: number;
  trunk: Pt[];
  echoLoop: Pt[];
  branches: BranchStroke[];
  leftSlab: HTMLCanvasElement;
  rightSlab: HTMLCanvasElement;
  boltLayer: HTMLCanvasElement;
}

function createPrng(seed: number): () => number {
  let state = Math.floor(seed * 9973) | 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0;
    return ((state >>> 0) & 0xfffffff) / 0x10000000;
  };
}

// Recursive asymmetric midpoint displacement matching real atmospheric breakdown bends
function subdivideLightning(
  p0: Pt,
  p1: Pt,
  iterations: number,
  initialDisp: number,
  rand: () => number,
): Pt[] {
  let pts: Pt[] = [p0, p1];
  let amp = initialDisp;

  for (let iter = 0; iter < iterations; iter += 1) {
    const next: Pt[] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const burst = rand() < 0.25 ? 1.55 : 0.72;
      const frac = 0.36 + rand() * 0.28;
      const off = (rand() - 0.5) * 2 * amp * burst;
      next.push(
        {
          x: a.x + dx * frac + nx * off,
          y: a.y + dy * frac + ny * off * 0.28,
        },
        b,
      );
    }
    pts = next;
    amp *= 0.55;
  }

  return pts;
}

function strokeTaperedPolyline(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  widthStart: number,
  widthEnd: number,
  alphaStart: number,
  alphaEnd: number,
  rgb: string,
) {
  if (pts.length < 2) return;
  const count = pts.length - 1;
  const slices = 6;
  const step = Math.max(1, Math.ceil(count / slices));

  for (let s = 0; s < count; s += step) {
    const e = Math.min(count, s + step);
    const t = (s + step * 0.5) / count;
    const lw = widthStart + (widthEnd - widthStart) * t;
    const alpha = alphaStart + (alphaEnd - alphaStart) * t;

    ctx.beginPath();
    ctx.moveTo(pts[s].x, pts[s].y);
    for (let k = s + 1; k <= e; k += 1) {
      ctx.lineTo(pts[k].x, pts[k].y);
    }
    ctx.lineWidth = lw;
    ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
    ctx.stroke();
  }
}

function paintBoltTree(
  ctx: CanvasRenderingContext2D,
  trunk: Pt[],
  echoLoop: Pt[],
  branches: BranchStroke[],
  width: number,
) {
  const scale = Math.max(0.95, Math.min(1.4, width / 1000));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter';

  // Optical electric-blue scattering corona passes around exact jagged lightning path (zero snow noise)
  const haloPasses: Array<[number, number, string]> = [
    [34 * scale, 0.05, '45, 130, 255'],
    [20 * scale, 0.1, '72, 162, 255'],
    [10.5 * scale, 0.22, '125, 198, 255'],
    [5 * scale, 0.44, '195, 232, 255'],
  ];

  for (const [lw, alpha, rgb] of haloPasses) {
    strokeTaperedPolyline(ctx, trunk, lw, lw * 0.85, alpha, alpha * 0.85, rgb);
    strokeTaperedPolyline(ctx, echoLoop, lw * 0.45, lw * 0.35, alpha * 0.6, alpha * 0.48, rgb);
    for (const b of branches) {
      strokeTaperedPolyline(
        ctx,
        b.pts,
        Math.max(0.8, lw * 0.28 * b.baseWidth),
        0.4,
        alpha * b.intensity * 0.62,
        0.02,
        rgb,
      );
    }
  }

  // Blinding crisp white photographic filament core
  for (const b of branches) {
    strokeTaperedPolyline(
      ctx,
      b.pts,
      Math.max(0.7, b.baseWidth * scale),
      0.24,
      b.intensity * 0.85,
      0.06,
      '255, 255, 255',
    );
  }
  strokeTaperedPolyline(ctx, echoLoop, 1.0 * scale, 0.65 * scale, 0.82, 0.75, '255, 255, 255');
  strokeTaperedPolyline(ctx, trunk, 3.4 * scale, 2.9 * scale, 0.52, 0.48, '255, 255, 255');
  strokeTaperedPolyline(ctx, trunk, 1.75 * scale, 1.5 * scale, 1.0, 1.0, '255, 255, 255');
}

export function createPhotorealisticCrackCurtain(
  width: number,
  height: number,
  seed = 7091,
): FractalThunderboltCurtain {
  const w = Math.max(320, Math.round(width));
  const h = Math.max(320, Math.round(height));
  const rand = createPrng(seed);

  // Diagonal jagged dielectric breakdown path splitting straight top-to-bottom down center
  const dispMid = Math.max(24, Math.min(42, w * 0.072));
  const dispEdge = Math.max(20, Math.min(34, w * 0.06));
  const pTop: Pt = { x: w * (0.43 + (rand() - 0.5) * 0.05), y: -4 };
  const pMid1: Pt = { x: w * (0.48 + (rand() - 0.5) * 0.05), y: h * 0.34 };
  const pMid2: Pt = { x: w * (0.49 + (rand() - 0.5) * 0.05), y: h * 0.66 };
  const pBot: Pt = { x: w * (0.56 + (rand() - 0.5) * 0.05), y: h + 4 };

  const seg1 = subdivideLightning(pTop, pMid1, 6, dispEdge, rand);
  const seg2 = subdivideLightning(pMid1, pMid2, 6, dispMid, rand);
  const seg3 = subdivideLightning(pMid2, pBot, 6, dispEdge, rand);
  const trunk = [...seg1, ...seg2.slice(1), ...seg3.slice(1)];

  const iA = Math.floor(trunk.length * 0.34);
  const iB = Math.floor(trunk.length * 0.58);
  const echoLoop = subdivideLightning(
    trunk[iA],
    trunk[iB],
    5,
    Math.max(14, Math.min(24, w * 0.04)),
    rand,
  );

  const branches: BranchStroke[] = [];
  const spawnBranch = (
    origin: Pt,
    dirX: number,
    length: number,
    slopeY: number,
    baseWidth: number,
    intensity: number,
    depth: number,
  ) => {
    const end: Pt = {
      x: origin.x + dirX * length,
      y: origin.y + length * slopeY,
    };
    const pts = subdivideLightning(origin, end, depth === 0 ? 5 : 4, length * 0.16, rand);
    branches.push({
      pts,
      baseWidth,
      intensity,
      triggerY: Math.max(0, Math.min(1, origin.y / h)),
    });

    if (depth === 0 && pts.length > 6) {
      const forkAt = pts[Math.floor(pts.length * (0.42 + rand() * 0.25))];
      spawnBranch(
        forkAt,
        dirX * (0.65 + rand() * 0.55),
        length * (0.45 + rand() * 0.25),
        slopeY + (rand() - 0.3) * 0.45,
        baseWidth * 0.55,
        intensity * 0.65,
        1,
      );
    }
  };

  const anchorFrac = [0.11, 0.22, 0.31, 0.46, 0.54, 0.68, 0.78, 0.88];
  const anchorDirs = [-1, 1, -1, 1, -1, 1, -1, 1];
  anchorFrac.forEach((f, idx) => {
    const pt = trunk[Math.min(trunk.length - 1, Math.floor(f * (trunk.length - 1)))];
    const reach = Math.max(66, (75 + rand() * 145) * Math.max(0.58, w / 1280));
    spawnBranch(
      pt,
      anchorDirs[idx],
      Math.max(44, reach),
      0.42 + rand() * 0.52,
      idx % 2 === 0 ? 1.1 : 0.85,
      0.58 + rand() * 0.26,
      0,
    );
  });

  // Left obsidian curtain slab clipped strictly along the interlocking jagged trunk seam
  const leftSlab = document.createElement('canvas');
  leftSlab.width = w;
  leftSlab.height = h;
  const lCtx = leftSlab.getContext('2d')!;
  lCtx.save();
  lCtx.beginPath();
  lCtx.moveTo(-2, -2);
  for (const pt of trunk) lCtx.lineTo(pt.x + 0.6, pt.y);
  lCtx.lineTo(-2, h + 2);
  lCtx.closePath();
  lCtx.clip();
  lCtx.fillStyle = '#07080d';
  lCtx.fillRect(0, 0, w, h);
  paintBoltTree(lCtx, trunk, echoLoop, branches, w);
  lCtx.restore();

  // Right obsidian curtain slab clipped along the exact complementary jagged seam
  const rightSlab = document.createElement('canvas');
  rightSlab.width = w;
  rightSlab.height = h;
  const rCtx = rightSlab.getContext('2d')!;
  rCtx.save();
  rCtx.beginPath();
  rCtx.moveTo(w + 2, -2);
  for (const pt of trunk) rCtx.lineTo(pt.x - 0.6, pt.y);
  rCtx.lineTo(w + 2, h + 2);
  rCtx.closePath();
  rCtx.clip();
  rCtx.fillStyle = '#07080d';
  rCtx.fillRect(0, 0, w, h);
  paintBoltTree(rCtx, trunk, echoLoop, branches, w);
  rCtx.restore();

  // Isolated glowing bolt layer used while lightning strikes downward before splitting open
  const boltLayer = document.createElement('canvas');
  boltLayer.width = w;
  boltLayer.height = h;
  const bCtx = boltLayer.getContext('2d')!;
  paintBoltTree(bCtx, trunk, echoLoop, branches, w);

  return { width: w, height: h, trunk, echoLoop, branches, leftSlab, rightSlab, boltLayer };
}

function getTrunkXAtY(trunk: Pt[], targetY: number): number {
  for (let i = 0; i < trunk.length - 1; i += 1) {
    const a = trunk[i];
    const b = trunk[i + 1];
    if (targetY >= a.y && targetY <= b.y) {
      const dy = b.y - a.y;
      const t = Math.abs(dy) > 0.001 ? (targetY - a.y) / dy : 0;
      return a.x + (b.x - a.x) * t;
    }
  }
  return trunk[trunk.length - 1]?.x ?? 0;
}

export function renderFractalThunderboltCurtain(
  ctx: CanvasRenderingContext2D,
  curtain: FractalThunderboltCurtain,
  grow: number,
  split: number,
  flash: number,
  timeSec: number,
) {
  const { width: w, height: h, leftSlab, rightSlab, boltLayer, trunk } = curtain;
  ctx.clearRect(0, 0, w, h);

  const clampedGrow = Math.max(0, Math.min(1, grow));
  const clampedSplit = Math.max(0, Math.min(1, split));
  const curtainFade = Math.max(0, 1 - Math.max(0, clampedSplit - 0.72) / 0.28);
  if (curtainFade <= 0.005) return;

  ctx.save();
  ctx.globalAlpha = curtainFade;

  if (clampedSplit <= 0.004) {
    // Phase 1: Solid dark obsidian barrier while jagged lightning strikes cleanly top-to-bottom
    ctx.fillStyle = '#07080d';
    ctx.fillRect(0, 0, w, h);

    if (clampedGrow > 0.004) {
      const cutY = clampedGrow * h;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, cutY);
      ctx.clip();

      ctx.drawImage(boltLayer, 0, 0);

      // Subtle return-stroke over-exposure pulse during peak strike
      if (flash > 0.05) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = curtainFade * Math.min(0.65, flash * 0.45);
        ctx.drawImage(boltLayer, 0, 0);
      }
      ctx.restore();

      // Intense ionization tip head while bolt propagates downward
      if (clampedGrow < 0.98) {
        const tipX = getTrunkXAtY(trunk, cutY);
        const rad = Math.max(22, w * 0.032);
        const g = ctx.createRadialGradient(tipX, cutY, 1, tipX, cutY, rad);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        g.addColorStop(0.28, 'rgba(120, 195, 255, 0.55)');
        g.addColorStop(1, 'rgba(30, 100, 255, 0)');
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = g;
        ctx.fillRect(tipX - rad, cutY - rad, rad * 2, rad * 2);
      }
    }
  } else {
    // Phase 2: Left & right interlocked fractal obsidian slabs part symmetrically around center
    const easeSplit = Math.pow(clampedSplit, 1.08);
    const gapShift = easeSplit * (w * 0.62);
    const tiltRad = Math.min(0.022, clampedSplit * 0.016);
    const pivotX = w * 0.5;
    const pivotY = h * 0.5;

    ctx.save();
    ctx.translate(pivotX - gapShift, pivotY);
    ctx.rotate(-tiltRad);
    ctx.drawImage(leftSlab, -pivotX, -pivotY);
    ctx.restore();

    ctx.save();
    ctx.translate(pivotX + gapShift, pivotY);
    ctx.rotate(tiltRad);
    ctx.drawImage(rightSlab, -pivotX, -pivotY);
    ctx.restore();

    // Subtle localized electric bridging sparks jumping across narrow gap only right as crack opens
    if (clampedSplit < 0.28) {
      const arcFade = (1 - clampedSplit / 0.28) * (0.75 + 0.25 * Math.sin(timeSec * 52));
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(145, 208, 255, ${(0.72 * arcFade).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      for (const frac of [0.28, 0.5, 0.72]) {
        const py = h * frac;
        const cx = getTrunkXAtY(trunk, py);
        const lx = cx - gapShift;
        const rx = cx + gapShift;
        const midX = cx + Math.sin(timeSec * 40 + frac * 19) * Math.min(18, gapShift * 0.45);
        ctx.beginPath();
        ctx.moveTo(lx, py - 3);
        ctx.lineTo(midX, py + Math.cos(timeSec * 33 + frac * 11) * 8);
        ctx.lineTo(rx, py + 3);
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}
