import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

interface LayerInfo {
  code: string;
  label: string;
  detail: string;
  stack: string;
  usedIn: string;
}

const LAYERS: LayerInfo[] = [
  {
    code: '01 ui',
    label: 'React + TypeScript',
    detail: 'Modular UI components, strict types & responsive layouts',
    stack: 'React 18 · TypeScript · Tailwind CSS',
    usedIn: 'Portfolio & AI Resume Builder',
  },
  {
    code: '02 api',
    label: 'Node.js + Express',
    detail: 'REST endpoints, JWT auth, RBAC middleware & validation',
    stack: 'Node.js · Express · JWT Auth',
    usedIn: 'JobPilot AI & AI Resume Builder',
  },
  {
    code: '03 data',
    label: 'MongoDB + MySQL',
    detail: 'Flexible document schemas & normalized SQL queries',
    stack: 'MongoDB · MySQL · DBMS',
    usedIn: 'Full-Stack SaaS Persistence',
  },
  {
    code: '04 ai',
    label: 'Python, ViT & Groq',
    detail: 'LLM resume generation & computer-vision inference pipelines',
    stack: 'Python · Groq LLM · ViT · CLIP',
    usedIn: 'Food Vision & ATS Suggestions',
  },
  {
    code: '05 ship',
    label: 'AWS & GitHub Actions',
    detail: 'Automated CI/CD deployment workflows & S3/EC2 hosting',
    stack: 'AWS EC2 · S3 · GitHub Actions',
    usedIn: 'Production CI/CD Releases',
  },
];

declare global {
  interface Window {
    HL?: {
      Cam: (azDeg: number, k: number, S: number) => unknown;
      fit: (C: unknown, pts: number[][], cx: number, cy: number) => void;
      proj: (C: unknown) => (x: number, y: number, z: number) => [number, number];
      unproj: (C: unknown, sx: number, sy: number, z: number) => [number, number];
      facing: (C: unknown) => (q: unknown) => boolean;
      rings: (x0: number, y0: number, x1: number, y1: number, r: number, b: number) => [unknown, unknown];
      prism: (P: unknown, front: unknown, ring: unknown, inner: unknown, z0: number, z1: number) => { sil: string; crease: string };
      ringAt: (P: unknown, ring: unknown, z: number) => [number, number][];
      poly: (pts: [number, number][]) => string;
      tween: (v: number, dur?: number) => unknown;
      tset: (tw: unknown, to: number, now: number, delay?: number) => void;
      tval: (tw: unknown, now: number) => number;
      tdone: (tw: unknown, now: number) => boolean;
      disposer: () => { add: (fn: () => void) => void; dispose: () => void };
      mk: (tag: string, attrs: Record<string, string | number>, parent: Element) => SVGElement;
      solid: (parent: Element) => { g: SVGGElement; sil: SVGPathElement; cr: SVGPathElement };
      put: (s: { sil: SVGPathElement; cr: SVGPathElement }, paths: { sil: string; crease: string }) => void;
      place: (el: Element, pt: [number, number]) => void;
      reflect: (svg: SVGSVGElement, parent: Element, P: unknown, front: unknown, ring: unknown, z0: number, depth: number) => void;
      register: (stage: Element, tick: (dt: number, now: number) => boolean) => { wake: () => void; unregister: () => void };
      pointer: (stage: Element, handlers: { move?: (pt: [number, number]) => void; leave?: () => void }) => () => void;
      setReducedMotion: (on: boolean) => void;
    };
  }
}

export function HairlineStackFigure() {
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const readRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const [activeLayer, setActiveLayer] = useState<number>(1);
  const selectFnRef = useRef<((idx: number) => void) | null>(null);
  const waveFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const HL = window.HL;
    const stage = stageRef.current;
    const svg = svgRef.current;
    const read = readRef.current;
    if (!HL || !stage || !svg || !read) return;

    HL.setReducedMotion(reducedMotion);
    const bag = HL.disposer();

    const N = LAYERS.length;
    const W = 82;
    const D = 56;
    const PLATE_H = 7;
    const GAP = 14;
    const LIFT = 9;
    const X_STEP = 3.2;

    const C = HL.Cam(45, 0.5, 1.48);
    const extremePts: number[][] = [];
    for (let i = 0; i < N; i++) {
      const ox = i * X_STEP;
      const zTop = i * GAP + PLATE_H + LIFT;
      extremePts.push([ox, 0, 0], [ox + W, D, zTop]);
    }
    HL.fit(C, extremePts, 200, 168);

    const P = HL.proj(C);
    const front = HL.facing(C);
    const g = HL.mk('g', {}, svg);

    const [baseRing] = HL.rings(-4, -4, W + (N - 1) * X_STEP + 4, D + 4, 8, 1.4);
    HL.reflect(svg, g, P, front, baseRing, 0, 12);

    const plates = LAYERS.map((_, i) => {
      const ox = i * X_STEP;
      const [ring, inner] = HL.rings(ox, 0, ox + W, D, 6, 1.3);
      const restZ = i * GAP + (i === 1 ? 4 : 0);
      const s = HL.solid(g);
      const dot = HL.mk('circle', { r: 1.5, class: i === 1 ? 'dot m' : 'dot off' }, s.g);
      return {
        i,
        ox,
        ring,
        inner,
        restZ,
        zTw: HL.tween(restZ, 700),
        solid: s,
        dot,
      };
    });

    const drawPlate = (idx: number, z0: number) => {
      const p = plates[idx];
      const paths = HL.prism(P, front, p.ring, p.inner, z0, z0 + PLATE_H);
      HL.put(p.solid, paths);
      const dotPt = P(p.ox + W - 9, D - 8, z0 + PLATE_H);
      HL.place(p.dot, dotPt);
    };

    plates.forEach((p, idx) => drawPlate(idx, p.restZ));

    const loop = HL.register(stage, (_dt, now) => {
      let moving = false;
      plates.forEach((p, idx) => {
        const z = HL.tval(p.zTw, now);
        drawPlate(idx, z);
        if (!HL.tdone(p.zTw, now)) moving = true;
      });
      return moving;
    });
    bag.add(loop.unregister);

    let currentActive = 1;
    const applySelection = (targetIdx: number) => {
      currentActive = targetIdx;
      setActiveLayer(targetIdx);
      const now = performance.now();
      const pivot = targetIdx >= 0 ? targetIdx : 1;

      plates.forEach((p, idx) => {
        const delay = Math.abs(idx - pivot) * 45;
        let nextZ = idx * GAP;
        if (targetIdx >= 0) {
          if (idx > targetIdx) nextZ += LIFT;
          else if (idx === targetIdx) nextZ += 4;
        } else if (idx === 1) {
          nextZ += 4;
        }
        HL.tset(p.zTw, nextZ, now, delay);
        const isHi = targetIdx >= 0 ? idx === targetIdx : idx === 1;
        p.solid.sil.classList.toggle('hi', isHi);
        p.solid.cr.classList.toggle('hi', isHi);
        p.dot.setAttribute('class', isHi ? 'dot' : idx === 1 && targetIdx < 0 ? 'dot m' : 'dot off');
      });

      read.textContent = targetIdx >= 0 ? LAYERS[targetIdx].code : 'rest';
      loop.wake();
    };

    selectFnRef.current = applySelection;

    const hitLayer = ([sx, sy]: [number, number]): number => {
      for (let i = N - 1; i >= 0; i--) {
        const p = plates[i];
        const [wx, wy] = HL.unproj(C, sx, sy, p.restZ + PLATE_H);
        if (wx >= p.ox && wx <= p.ox + W && wy >= 0 && wy <= D) {
          return i;
        }
      }
      return -1;
    };

    bag.add(
      HL.pointer(stage, {
        move: (pt) => {
          const hit = hitLayer(pt);
          if (hit !== currentActive) applySelection(hit);
        },
        leave: () => applySelection(-1),
      }),
    );

    applySelection(1);

    let waveTimers: number[] = [];
    const clearWave = () => {
      waveTimers.forEach((id) => window.clearTimeout(id));
      waveTimers = [];
    };

    const runJumpWave = () => {
      if (reducedMotion) return;
      clearWave();
      [0, 1, 2, 3, 4].forEach((layerIdx, step) => {
        const timerId = window.setTimeout(() => {
          applySelection(layerIdx);
        }, step * 115);
        waveTimers.push(timerId);
      });
      waveTimers.push(window.setTimeout(() => applySelection(1), 760));
    };
    waveFnRef.current = runJumpWave;

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      let armed = true;
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && armed) {
            armed = false;
            runJumpWave();
          } else if (!entry.isIntersecting) {
            armed = true;
          }
        },
        { threshold: 0.25 },
      );
      io.observe(stage);
    }

    bag.add(() => {
      clearWave();
      io?.disconnect();
      svg.replaceChildren();
    });

    return () => {
      selectFnRef.current = null;
      waveFnRef.current = null;
      bag.dispose();
    };
  }, [reducedMotion]);

  const handleReplayWave = useCallback(() => {
    waveFnRef.current?.();
  }, []);

  const currentInfo = activeLayer >= 0 ? LAYERS[activeLayer] : LAYERS[1];

  return (
    <div>
      <div className="card-3d-float-sm flex items-center justify-between gap-3 border-b border-ink/10 pb-3.5">
        <div>
          <p className="font-mono text-xs text-muted">Full-stack inspector</p>
          <p
            className="mt-0.5 text-lg font-bold tracking-tight text-ink"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {currentInfo.label}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            ref={readRef}
            className="rounded-md bg-surface px-2.5 py-1 font-mono text-xs font-medium text-accent"
          >
            02 api
          </span>
          <button
            type="button"
            onClick={handleReplayWave}
            aria-label="Replay isometric layer wave"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-accent/35 bg-surface px-3 py-1 font-mono text-[11px] font-medium text-accent transition-colors duration-150 hover:bg-accent hover:text-accent-ink"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.7} />
            <span>Wave</span>
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        data-hairline
        className="card-3d-float hl-figure relative mx-auto my-2 w-full max-w-[440px]"
        style={{ aspectRatio: '5 / 4' }}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 400 320"
          className="h-full w-full"
          role="img"
          aria-label="Interactive isometric full-stack architecture layers"
        />
      </div>

      {/* Live morphing architecture telemetry bar */}
      <div className="card-3d-float-sm mb-4 grid grid-cols-1 gap-2 border-y border-ink/10 py-3 sm:grid-cols-2">
        <div>
          <p className="font-mono text-[11px] text-muted">Layer responsibility</p>
          <p className="mt-0.5 text-xs font-medium text-ink">{currentInfo.detail}</p>
        </div>
        <div className="sm:text-right">
          <p className="font-mono text-[11px] text-muted">Applied in</p>
          <p className="mt-0.5 font-mono text-xs font-medium text-accent">
            {currentInfo.usedIn}
          </p>
        </div>
      </div>

      <div className="card-3d-float-sm flex flex-wrap gap-2" role="tablist" aria-label="Architecture layers">
        {LAYERS.map((layer, idx) => {
          const active = activeLayer === idx;
          return (
            <button
              key={layer.code}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectFnRef.current?.(idx)}
              className={`min-h-[36px] rounded-full border px-3.5 py-1 font-mono text-xs transition-colors duration-150 ${
                active
                  ? 'border-accent bg-accent text-accent-ink'
                  : 'border-ink/15 bg-paper text-ink hover:border-accent hover:text-accent'
              }`}
            >
              {layer.code}
            </button>
          );
        })}
      </div>
    </div>
  );
}
