import { useEffect, useRef, type MutableRefObject } from 'react';
import { ChevronDown, Zap } from 'lucide-react';
import {
  createPhotorealisticCrackCurtain,
  renderFractalThunderboltCurtain,
  type FractalThunderboltCurtain,
} from '../lib/thunderboltRenderer';

export interface ScrollFractureTargets {
  grow: number;
  split: number;
  flash: number;
  open: boolean;
}

interface SkillsCrackOverlayProps {
  isOpen: boolean;
  targetsRef: MutableRefObject<ScrollFractureTargets>;
  onSkipReveal: () => void;
}

export function SkillsCrackOverlay({
  isOpen,
  targetsRef,
  onSkipReveal,
}: SkillsCrackOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<FractalThunderboltCurtain | null>(null);
  const smoothedRef = useRef({ grow: 0, split: 0, flash: 0 });
  const isOpenRef = useRef(isOpen);
  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncSize = () => {
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      curtainRef.current = createPhotorealisticCrackCurtain(w, h, 7091);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    let rafId = 0;
    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;

      const target = targetsRef.current;
      const cur = smoothedRef.current;

      cur.grow += (target.grow - cur.grow) * 0.16;
      cur.split += (target.split - cur.split) * 0.14;
      cur.flash += (target.flash - cur.flash) * 0.2;

      if (hintRef.current) {
        const hintAlpha = isOpenRef.current ? 0 : Math.max(0, 1 - cur.split * 4.5);
        hintRef.current.style.opacity = hintAlpha.toFixed(3);
      }

      if (cur.split > 0.995 && isOpenRef.current) return;

      if (curtainRef.current) {
        renderFractalThunderboltCurtain(
          ctx,
          curtainRef.current,
          cur.grow,
          cur.split,
          cur.flash,
          now * 0.001,
        );
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [targetsRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden={isOpen || undefined}
      className={`pointer-events-none absolute inset-0 z-30 overflow-hidden transition-opacity duration-200 ${
        isOpen ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />

      {!isOpen && (
        <div
          ref={hintRef}
          className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center"
        >
          <button
            type="button"
            onClick={onSkipReveal}
            className="pointer-events-auto group inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-carbon/85 px-4 py-2 font-mono text-[11px] text-carbon-ink transition-[border-color,transform] duration-200 hover:scale-105 hover:border-blazer"
          >
            <Zap className="h-3.5 w-3.5 text-blazer" strokeWidth={1.7} />
            <span className="whitespace-nowrap">Scroll to reveal</span>
            <ChevronDown
              className="h-3.5 w-3.5 text-carbon-muted transition-transform duration-200 group-hover:translate-y-0.5"
              strokeWidth={1.6}
            />
          </button>
        </div>
      )}
    </div>
  );
}
