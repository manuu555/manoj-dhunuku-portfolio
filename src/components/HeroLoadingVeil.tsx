import { useEffect, useRef, useState } from 'react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { startScroll, stopScroll } from '../lib/smoothScroll';

interface HeroLoadingVeilProps {
  ready: boolean;
  onHandover: () => void;
}

export function HeroLoadingVeil({ ready, onHandover }: HeroLoadingVeilProps) {
  const reducedMotion = useReducedMotionPreference();
  const [dismissed, setDismissed] = useState(reducedMotion);
  const [clearing, setClearing] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [progress, setProgress] = useState(reducedMotion ? 1 : 0.04);

  const springRef = useRef({ value: 0.04, velocity: 0 });
  const handedOverRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || dismissed || lifting) return;
    stopScroll();
    return () => startScroll();
  }, [reducedMotion, dismissed, lifting]);

  // Smooth spring progress driving editorial signature reveal & tabular counter
  useEffect(() => {
    if (reducedMotion || dismissed) return;

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dtMs = Math.min(64, now - last);
      last = now;

      const target = ready ? 1 : 0.74;
      const tension = ready ? 190 : 16;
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

  // Curved obsidian exhibition curtain exit sequence:
  // 1) Illuminated signature locks cleanly at 100%
  // 2) Typography settles upward & hands over to Hero 3D rise
  // 3) Full rounded-bottom dark curtain sweeps smoothly off the top of the viewport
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

    const clearTimer = window.setTimeout(() => setClearing(true), 220);
    const liftTimer = window.setTimeout(() => {
      if (!handedOverRef.current) {
        handedOverRef.current = true;
        onHandover();
      }
      setLifting(true);
    }, 460);

    const removeTimer = window.setTimeout(() => {
      setDismissed(true);
    }, 1320);

    return () => {
      window.clearTimeout(clearTimer);
      window.clearTimeout(liftTimer);
      window.clearTimeout(removeTimer);
    };
  }, [ready, reducedMotion, onHandover]);

  if (dismissed) return null;

  const pct = Math.min(100, Math.max(0, Math.round(progress * 100)));
  const revealClipPct = Math.max(0, (1 - progress) * 100).toFixed(2);
  const phaseLabel =
    pct < 45
      ? 'Initializing WebGL scene'
      : pct < 92
        ? 'Compiling shader surfaces'
        : 'Ready';

  return (
    <div
      role="status"
      aria-label={ready ? 'Loaded portfolio scene' : 'Loading interactive portfolio'}
      style={{
        pointerEvents: ready ? 'none' : 'auto',
        transform: lifting ? 'translateY(-104%)' : 'translateY(0%)',
        transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="hero-cool-stage fixed inset-0 z-[500] flex flex-col justify-between overflow-hidden rounded-b-[2.25rem] border-b border-blazer/25 px-6 py-8 sm:px-12 sm:py-10 will-change-transform"
    >
      {/* Top Row: Location & Engineering Classification */}
      <div
        style={{
          opacity: clearing ? 0 : 1,
          transform: clearing ? 'translateY(-10px)' : 'translateY(0)',
          transition: 'opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="flex items-center justify-between font-mono text-[11px] text-carbon-secondary"
      >
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-blazer" aria-hidden="true" />
          <span>Manoj Dhunuku / Portfolio</span>
        </span>
        <span className="text-blazer">Chennai, India</span>
      </div>

      {/* Center Stage: Left-to-Right Luminous Clip-Fill Editorial Typographic Wipe */}
      <div
        style={{
          opacity: clearing ? 0 : 1,
          transform: clearing ? 'translateY(-18px) scale(0.985)' : 'translateY(0) scale(1)',
          transition: 'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative mx-auto flex w-full max-w-4xl flex-col items-center text-center"
      >
        <p className="mb-3 font-mono text-[11px] text-blazer sm:mb-4 sm:text-xs">
          Full Stack &amp; AI Developer
        </p>

        <div className="relative select-none" aria-hidden="true">
          {/* Muted Ghost Wordmark */}
          <span
            className="block whitespace-nowrap font-medium tracking-tight text-carbon-ink/15"
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(2.35rem, 7.6vw, 5.5rem)',
              lineHeight: 0.98,
              letterSpacing: '-0.03em',
            }}
          >
            Manoj Dhunuku
          </span>

          {/* Razor-Sharp Sweeping Lit Wordmark Clip-Revealed Left to Right */}
          <span
            className="hero-headline-3d absolute inset-0 block whitespace-nowrap font-medium tracking-tight text-carbon-ink"
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(2.35rem, 7.6vw, 5.5rem)',
              lineHeight: 0.98,
              letterSpacing: '-0.03em',
              clipPath: `inset(0 ${revealClipPct}% 0 0)`,
            }}
          >
            Manoj Dhunuku
          </span>
        </div>
      </div>

      {/* Bottom Telemetry Bar: Real Phase Copy + Precision Progress Filament + Large Serif Counter */}
      <div
        style={{
          opacity: clearing ? 0 : 1,
          transform: clearing ? 'translateY(8px)' : 'translateY(0)',
          transition: 'opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="space-y-3"
      >
        <div className="flex items-end justify-between gap-4">
          <span className="font-mono text-[11px] text-carbon-secondary">
            {phaseLabel}
          </span>
          <div
            className="flex items-baseline gap-1 font-medium tabular-nums tracking-tight text-carbon-ink"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            <span className="text-3xl sm:text-4xl">{String(pct).padStart(3, '0')}</span>
            <span className="font-mono text-xs text-blazer">%</span>
          </div>
        </div>

        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/12">
          <div
            className="h-full w-full origin-left bg-blazer"
            style={{ transform: `scaleX(${progress.toFixed(4)})` }}
          />
        </div>
      </div>
    </div>
  );
}
