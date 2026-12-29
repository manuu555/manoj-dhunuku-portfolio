import { useEffect, useRef } from 'react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

const CELL = 24;
const SOLID_UNTIL = 0.16;
const LIFT = 2;
const ACCENT_SHARE = 0.06;

const noiseHash = (x: number, y: number): number => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const readCssVar = (name: string, fallback: string) => {
  if (typeof document === 'undefined') return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
};

export function ChequeredDissolve() {
  const reducedMotion = useReducedMotionPreference();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const surface = readCssVar('--color-carbon', '#0a0b0e');
    const accent = readCssVar('--color-burn', '#02d2e3');

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width <= 0 || height <= 0) return;

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(width * ratio);
      const targetH = Math.round(height * ratio);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const vh = window.innerHeight || 1;
      const progress = reducedMotion
        ? 0.65
        : clamp01(1 - rect.top / Math.max(1, vh));

      const columns = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);
      const lift = progress * LIFT;

      for (let y = 0; y < rows; y += 1) {
        const depth = y / Math.max(1, rows - 1) + lift;
        if (depth > 1) break;
        const solid = depth <= SOLID_UNTIL;
        const fade = clamp01(1 - (depth - SOLID_UNTIL) / (1 - SOLID_UNTIL));
        if (!solid && fade <= 0) break;

        for (let x = 0; x < columns; x += 1) {
          if (!solid) {
            if ((x + y) % 2 !== 0) continue;
            if (noiseHash(x, y) > fade) continue;
          }
          ctx.fillStyle =
            !solid && noiseHash(x + 101, y + 57) < ACCENT_SHARE ? accent : surface;
          ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
    };

    let rafId = 0;
    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        render();
      });
    };

    render();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[24svh] w-full"
    />
  );
}
