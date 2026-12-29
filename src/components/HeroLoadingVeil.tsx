import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { startScroll, stopScroll } from '../lib/smoothScroll';
import {
  isVeilSceneReady,
  signalVeilReveal,
  subscribeVeilSceneReady,
} from '../lib/veilCoordinator';

const OUTER_R = 22;
const INNER_R = 14;
const OUTER_CIRC = 2 * Math.PI * OUTER_R;
const INNER_CIRC = 2 * Math.PI * INNER_R;

export function HeroLoadingVeil() {
  const { pathname, hash } = useLocation();
  const reducedMotion = useReducedMotionPreference();
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState(reducedMotion);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(reducedMotion ? 1 : 0.04);
  const [spinDeg, setSpinDeg] = useState(0);

  const springRef = useRef({ value: 0.04, velocity: 0 });
  const handedOverRef = useRef(false);

  // Coordinate initial load readiness across all routes and scrolled home positions
  const initialMountRef = useRef({
    waitingForHeroTop:
      pathname === '/' &&
      !hash &&
      (typeof window === 'undefined' || window.scrollY <= window.innerHeight * 0.85),
  });

  useEffect(() => {
    if (reducedMotion) {
      setReady(true);
      return;
    }

    if (!initialMountRef.current.waitingForHeroTop) {
      const quickTimer = window.setTimeout(() => setReady(true), 320);
      return () => window.clearTimeout(quickTimer);
    }

    if (isVeilSceneReady()) {
      setReady(true);
      return;
    }

    const unsubscribe = subscribeVeilSceneReady(() => setReady(true));
    const backstop = window.setTimeout(() => setReady(true), 1850);
    return () => {
      unsubscribe();
      window.clearTimeout(backstop);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || dismissed || exiting) return;
    stopScroll();
    return () => startScroll();
  }, [reducedMotion, dismissed, exiting]);

  // Smooth spring progress + silky refresh orbital rotation until ready
  useEffect(() => {
    if (reducedMotion || dismissed) return;

    let rafId = 0;
    let last = performance.now();
    const t0 = last;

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

      const elapsedSec = (now - t0) / 1000;
      setSpinDeg((elapsedSec * 290) % 3600);

      if (ready && value > 0.996 && Math.abs(velocity) < 0.02) {
        return;
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [ready, reducedMotion, dismissed]);

  useEffect(() => {
    if (reducedMotion) {
      if (!handedOverRef.current) {
        handedOverRef.current = true;
        signalVeilReveal();
      }
      setDismissed(true);
      return;
    }

    if (!ready) return;

    const handoverTimer = window.setTimeout(() => {
      if (!handedOverRef.current) {
        handedOverRef.current = true;
        signalVeilReveal();
      }
      setExiting(true);
    }, 280);

    const removeTimer = window.setTimeout(() => {
      setDismissed(true);
    }, 820);

    return () => {
      window.clearTimeout(handoverTimer);
      window.clearTimeout(removeTimer);
    };
  }, [ready, reducedMotion]);

  if (dismissed) return null;

  const outerArcLen = OUTER_CIRC * (0.28 + 0.72 * Math.min(1, Math.max(0, progress)));
  const innerArcLen = INNER_CIRC * 0.42;

  return (
    <div
      role="status"
      aria-label={ready ? 'Loaded portfolio scene' : 'Loading interactive portfolio'}
      style={{
        pointerEvents: ready ? 'none' : 'auto',
        opacity: exiting ? 0 : 1,
        transition: 'opacity 480ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="fixed inset-0 z-[500] flex flex-col items-center justify-center bg-paper"
    >
      <div
        style={{
          opacity: exiting ? 0 : 1,
          transform: exiting ? 'translateY(-10px) scale(0.96)' : 'translateY(0) scale(1)',
          transition:
            'opacity 360ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="flex flex-col items-center"
      >
        {/* Clean Minimal Precision Refresh Ring Above */}
        <svg
          viewBox="0 0 60 60"
          className="h-14 w-14"
          fill="none"
          aria-hidden="true"
        >
          {/* Quiet Track Circle */}
          <circle
            cx="30"
            cy="30"
            r={OUTER_R}
            stroke="currentColor"
            strokeOpacity="0.1"
            strokeWidth="1.5"
            className="text-ink"
          />

          {/* Primary Ink Refresh Arc */}
          <circle
            cx="30"
            cy="30"
            r={OUTER_R}
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray={`${outerArcLen.toFixed(1)} ${OUTER_CIRC.toFixed(1)}`}
            transform={`rotate(${(spinDeg - 90).toFixed(1)} 30 30)`}
            className="text-ink"
          />

          {/* Counter-Rotating Sapphire/Teal Accent Arc */}
          <circle
            cx="30"
            cy="30"
            r={INNER_R}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray={`${innerArcLen.toFixed(1)} ${INNER_CIRC.toFixed(1)}`}
            transform={`rotate(${(-spinDeg * 1.35).toFixed(1)} 30 30)`}
            className="text-accent"
          />

          {/* Center Pinpoint */}
          <circle cx="30" cy="30" r="2.2" className="fill-accent" />
        </svg>

        {/* Quiet Small Name Below */}
        <p className="mt-4 font-mono text-xs font-medium tracking-tight text-ink">
          Manoj Dhunuku
        </p>
      </div>

      {/* Hairline Bottom Progress Track */}
      <div className="fixed inset-x-0 bottom-0 h-[2px] bg-ink/8">
        <div
          className="h-full w-full origin-left bg-accent"
          style={{ transform: `scaleX(${progress.toFixed(4)})` }}
        />
      </div>
    </div>
  );
}
