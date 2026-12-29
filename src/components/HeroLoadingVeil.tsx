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
  const [progress, setProgress] = useState(reducedMotion ? 1 : 0.05);
  const [veilOpacity, setVeilOpacity] = useState(1);

  const springRef = useRef({ value: 0.05, velocity: 0 });
  const veilOpacityRef = useRef({ value: 1, velocity: 0 });
  const handedOverRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || dismissed) return;
    stopScroll();
    return () => startScroll();
  }, [reducedMotion, dismissed]);

  // Drive damped progress bar & helmet silhouette fill
  useEffect(() => {
    if (reducedMotion || dismissed) return;

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dtMs = Math.min(64, now - last);
      last = now;

      const target = ready ? 1 : 0.7;
      const tension = ready ? 170 : 10;
      const friction = ready ? 26 : 30;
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
      setProgress(Math.min(1, Math.max(0.02, value)));

      if (lifting) {
        let ov = veilOpacityRef.current.value;
        let ovel = veilOpacityRef.current.velocity;
        for (let i = 0; i < steps; i++) {
          const force = -70 * (ov - 0);
          const damping = -24 * ovel;
          ovel += (force + damping) * h;
          ov += ovel * h;
        }
        veilOpacityRef.current = { value: ov, velocity: ovel };
        setVeilOpacity(Math.max(0, ov));
        if (ov <= 0.004) {
          setDismissed(true);
          return;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [ready, lifting, reducedMotion, dismissed]);

  // 3-beat exit sequence matching reference handover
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

    setClearing(true);
    const liftTimer = window.setTimeout(() => {
      if (!handedOverRef.current) {
        handedOverRef.current = true;
        onHandover();
      }
      setLifting(true);
    }, 670);

    const safetyRemoveTimer = window.setTimeout(() => {
      setDismissed(true);
    }, 3000);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(safetyRemoveTimer);
    };
  }, [ready, reducedMotion, onHandover]);

  if (dismissed) return null;

  return (
    <div
      role="status"
      aria-label={ready ? 'Loaded portfolio scene' : 'Loading interactive portfolio'}
      style={{
        opacity: veilOpacity,
        pointerEvents: ready ? 'none' : 'auto',
      }}
      className="hero-cool-stage fixed inset-0 z-[500] flex flex-col items-center justify-center"
    >
      <div
        className="flex flex-col items-center transition-[opacity,transform] duration-300"
        style={{
          opacity: clearing ? 0 : 1,
          transform: clearing ? 'translateY(-0.75rem)' : 'translateY(0)',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div
          className="relative h-[8.5rem] w-[7.2rem]"
          style={{
            maskImage: 'url(/assets/hero/helmet-mask.png)',
            WebkitMaskImage: 'url(/assets/hero/helmet-mask.png)',
            maskSize: 'contain',
            WebkitMaskSize: 'contain',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
            maskPosition: 'center',
            WebkitMaskPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-carbon-ink/12" />
          <div
            className="absolute inset-0 origin-top bg-carbon-ink"
            style={{ transform: `scaleY(${progress})` }}
          />
        </div>

        <p className="mt-7 font-mono text-sm font-medium text-carbon-ink">
          Manoj Dhunuku
        </p>
      </div>

      {/* 4px progress bar along the bottom edge */}
      <div
        className="fixed inset-x-0 bottom-0 h-1 bg-white/10 transition-opacity duration-300"
        style={{ opacity: clearing ? 0 : 1 }}
      >
        <div
          className="h-full origin-left bg-blazer"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}
