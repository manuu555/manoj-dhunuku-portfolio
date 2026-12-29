import { useEffect, useRef, useState } from 'react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { startScroll, stopScroll } from '../lib/smoothScroll';

interface HeroLoadingVeilProps {
  ready: boolean;
  onHandover: () => void;
}

const OUTER_CIRCUMFERENCE = 2 * Math.PI * 52;

export function HeroLoadingVeil({ ready, onHandover }: HeroLoadingVeilProps) {
  const reducedMotion = useReducedMotionPreference();
  const [dismissed, setDismissed] = useState(reducedMotion);
  const [clearing, setClearing] = useState(false);
  const [splitting, setSplitting] = useState(false);
  const [progress, setProgress] = useState(reducedMotion ? 1 : 0.04);

  const springRef = useRef({ value: 0.04, velocity: 0 });
  const handedOverRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || dismissed || splitting) return;
    stopScroll();
    return () => startScroll();
  }, [reducedMotion, dismissed, splitting]);

  // Smooth spring progress meter advancing to 0.72 while compiling, snapping to 1.0 on ready
  useEffect(() => {
    if (reducedMotion || dismissed) return;

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dtMs = Math.min(64, now - last);
      last = now;

      const target = ready ? 1 : 0.72;
      const tension = ready ? 185 : 14;
      const friction = ready ? 26 : 28;
      const steps = Math.max(1, Math.ceil(dtMs));
      const h = dtMs / 1000 / steps;

      let { value, velocity } = springRef.current;
      for (let i = 0; i < steps; i++) {
        const force = -tension * (value - target);
        const damping = -friction * velocity;
        velocity += (force + damping) * h;
        value += velocity * h;
      }
      springRef.current = { value, velocity };
      setProgress(Math.min(1, Math.max(0.04, value)));

      if (ready && value > 0.996 && Math.abs(velocity) < 0.02) {
        return;
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [ready, reducedMotion, dismissed]);

  // Split-horizon shutter exit sequence:
  // 1) Ring & telemetry settle at 100%
  // 2) Core emblem clears while triggering Hero 3D entrance
  // 3) Upper & lower obsidian shutters part away from the center sapphire horizon line
  useEffect(() => {
    if (reducedMotion) {
      if (!handedOverRef.current) {
        handedOverRef.current = true;
        onHandover();
      }
      setDismissed(true);
      return;
    }

    if (!ready) return;

    const clearTimer = window.setTimeout(() => setClearing(true), 240);
    const splitTimer = window.setTimeout(() => {
      if (!handedOverRef.current) {
        handedOverRef.current = true;
        onHandover();
      }
      setSplitting(true);
    }, 560);

    const removeTimer = window.setTimeout(() => {
      setDismissed(true);
    }, 1450);

    return () => {
      window.clearTimeout(clearTimer);
      window.clearTimeout(splitTimer);
      window.clearTimeout(removeTimer);
    };
  }, [ready, reducedMotion, onHandover]);

  if (dismissed) return null;

  const pct = Math.min(100, Math.max(0, Math.round(progress * 100)));
  const dashOffset = OUTER_CIRCUMFERENCE * (1 - progress);
  const arcSpinDeg = (progress * 210).toFixed(1);

  return (
    <div
      role="status"
      aria-label={ready ? 'Loaded portfolio scene' : 'Loading interactive portfolio'}
      style={{ pointerEvents: ready ? 'none' : 'auto' }}
      className="fixed inset-0 z-[500] overflow-hidden"
    >
      {/* Upper Split Obsidian Shutter */}
      <div
        aria-hidden="true"
        style={{
          transform: splitting ? 'translateY(-102%)' : 'translateY(0%)',
          transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="hero-cool-stage absolute inset-x-0 top-0 h-1/2 border-b border-white/10 will-change-transform"
      />

      {/* Lower Split Obsidian Shutter */}
      <div
        aria-hidden="true"
        style={{
          transform: splitting ? 'translateY(102%)' : 'translateY(0%)',
          transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="hero-cool-stage absolute inset-x-0 bottom-0 h-1/2 border-t border-white/10 will-change-transform"
      />

      {/* Center Sapphire Horizon Filament Expanding Outward */}
      <div
        aria-hidden="true"
        style={{
          opacity: splitting ? 0 : clearing ? 0.9 : 0.65,
          transition: 'opacity 380ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/10"
      >
        <div
          className="h-full w-full origin-center bg-blazer"
          style={{ transform: `scaleX(${progress.toFixed(4)})` }}
        />
      </div>

      {/* Centered Orbital Monogram Crest & Live Telemetry */}
      <div
        style={{
          opacity: clearing ? 0 : 1,
          transform: clearing ? 'scale(0.94) translateY(-10px)' : 'scale(1) translateY(0)',
          transition:
            'opacity 340ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6"
      >
        <div className="relative flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36">
          <svg
            viewBox="0 0 120 120"
            className="h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            {/* Outer Precision Track */}
            <circle
              cx="60"
              cy="60"
              r="52"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1.2"
              className="text-carbon-ink"
            />
            {/* Dynamic Progress Arc */}
            <circle
              cx="60"
              cy="60"
              r="52"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray={OUTER_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 60 60)"
              className="text-blazer"
            />
            {/* Counter-Rotating Dashed Instrument Ring */}
            <circle
              cx="60"
              cy="60"
              r="40"
              stroke="currentColor"
              strokeOpacity="0.4"
              strokeWidth="1"
              strokeDasharray="6 10"
              transform={`rotate(${arcSpinDeg} 60 60)`}
              className="text-carbon-ink"
            />
          </svg>

          {/* Editorial Monogram Mark inside Orbital Crest */}
          <span
            className="absolute text-3xl font-medium tracking-tight text-carbon-ink sm:text-4xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            MD
          </span>
        </div>

        <p
          className="mt-5 text-xl font-medium tracking-tight text-carbon-ink sm:text-2xl"
          style={{ fontFamily: 'var(--font-editorial)' }}
        >
          Manoj Dhunuku
        </p>

        <div className="mt-2.5 flex items-center gap-3 font-mono text-xs text-carbon-secondary">
          <span>Full Stack &amp; AI Developer</span>
          <span aria-hidden="true" className="text-blazer">/</span>
          <span className="min-w-[3.2ch] text-right font-semibold tabular-nums text-blazer">
            {String(pct).padStart(2, '0')}%
          </span>
        </div>
      </div>
    </div>
  );
}
