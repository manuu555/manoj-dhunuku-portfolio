import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { isVeilRevealed, subscribeVeilReveal } from '../lib/veilCoordinator';

interface ReflectiveCard3DProps {
  children: ReactNode;
  variant?: 'carbon' | 'light';
  delay?: number;
  tiltMax?: number;
  kinetic?: boolean;
  className?: string;
}

export function ReflectiveCard3D({
  children,
  variant = 'carbon',
  delay = 0,
  tiltMax = 7,
  kinetic = false,
  className = '',
}: ReflectiveCard3DProps) {
  const reducedMotion = useReducedMotionPreference();
  const cardRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(reducedMotion);
  const [veilReady, setVeilReady] = useState(() => reducedMotion || isVeilRevealed());
  const [entered, setEntered] = useState(reducedMotion);
  const [swept, setSwept] = useState(false);
  const [scrollGlint, setScrollGlint] = useState({
    rx: 0,
    ry: 0,
    gx: '50%',
    gy: '50%',
    glintO: '0.18',
  });
  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    gx: '50%',
    gy: '50%',
    hover: false,
  });

  useEffect(() => {
    if (reducedMotion || isVeilRevealed()) {
      setVeilReady(true);
      return;
    }
    return subscribeVeilReveal(() => setVeilReady(true));
  }, [reducedMotion]);

  // Observe visibility once so cards trigger entrance right after the refresh veil clears
  useEffect(() => {
    if (reducedMotion) {
      setInView(true);
      return;
    }
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -4% 0px' },
    );
    io.observe(el);

    return () => io.disconnect();
  }, [reducedMotion]);

  // Kinetic 3D perspective jump + specular light sweep when scrolled into view after veil handover
  useEffect(() => {
    if (reducedMotion) {
      setEntered(true);
      return;
    }
    if (!inView || !veilReady) return;
    setEntered(true);
    const sweepTimer = window.setTimeout(() => setSwept(true), delay + 140);
    return () => window.clearTimeout(sweepTimer);
  }, [delay, inView, veilReady, reducedMotion]);

  // Subtle scroll-driven specular reflection & tilt for kinetic cards across mobile and desktop
  useEffect(() => {
    if (reducedMotion || !kinetic) return;
    const el = cardRef.current;
    if (!el) return;

    let rafId = 0;
    const updateScrollSheen = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 820;
      if (rect.bottom < -40 || rect.top > vh + 40) return;

      const centerRatio = (rect.top + rect.height * 0.5) / vh;
      const clamped = Math.min(1, Math.max(0, centerRatio));
      const gy = (24 + clamped * 52).toFixed(1);
      const gx = (34 + Math.sin(clamped * Math.PI) * 32).toFixed(1);
      const rx = Number(((0.5 - clamped) * Math.min(4.2, tiltMax * 0.7)).toFixed(2));
      const ry = Number((Math.sin(clamped * Math.PI) * 1.4).toFixed(2));
      const glintO = (0.16 + Math.sin(clamped * Math.PI) * 0.24).toFixed(2);

      setScrollGlint((prev) => {
        const nextGy = `${gy}%`;
        if (Math.abs(prev.rx - rx) < 0.08 && Math.abs(parseFloat(prev.gy) - parseFloat(gy)) < 0.6) {
          return prev;
        }
        return {
          rx,
          ry,
          gx: `${gx}%`,
          gy: nextGy,
          glintO,
        };
      });
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollSheen);
    };

    updateScrollSheen();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [kinetic, reducedMotion, tiltMax]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * tiltMax * 2).toFixed(2)),
      ry: Number((px * tiltMax * 2).toFixed(2)),
      gx: `${((px + 0.5) * 100).toFixed(1)}%`,
      gy: `${((py + 0.5) * 100).toFixed(1)}%`,
      hover: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt((prev) => ({
      ...prev,
      rx: 0,
      ry: 0,
      hover: false,
    }));
  };

  const activeRx = tilt.hover ? tilt.rx : kinetic ? scrollGlint.rx : 0;
  const activeRy = tilt.hover ? tilt.ry : kinetic ? scrollGlint.ry : 0;
  const activeGx = tilt.hover ? tilt.gx : kinetic ? scrollGlint.gx : tilt.gx;
  const activeGy = tilt.hover ? tilt.gy : kinetic ? scrollGlint.gy : tilt.gy;
  const activeGlint = tilt.hover ? '1' : kinetic ? scrollGlint.glintO : '0.18';

  const initialTransform = kinetic
    ? 'perspective(1200px) rotateX(15deg) rotateY(-4deg) translateY(58px) scale(0.93)'
    : 'perspective(1200px) rotateX(11deg) rotateY(0deg) translateY(38px) scale(0.96)';

  const restTransform = entered
    ? `perspective(1200px) rotateX(${activeRx}deg) rotateY(${activeRy}deg) translateY(${tilt.hover ? -6 : 0}px) scale(${tilt.hover ? 1.01 : 1})`
    : initialTransform;

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          opacity: entered ? 1 : 0,
          transform: reducedMotion ? 'none' : restTransform,
          transitionDelay: entered && !tilt.hover ? `${delay}ms` : '0ms',
          '--gx': activeGx,
          '--gy': activeGy,
          '--glint-o': activeGlint,
          '--reflect-sheen-var':
            variant === 'carbon'
              ? 'var(--reflect-sheen-dark)'
              : 'var(--reflect-sheen-light)',
          '--sweep-o': swept ? '0.52' : '0.16',
          '--sweep-x': swept ? '130%' : '-120%',
        } as React.CSSProperties
      }
      className={`card-3d-stage relative overflow-hidden ${
        variant === 'carbon'
          ? 'card-3d-surface-carbon card-3d-rim'
          : 'card-3d-surface-light card-3d-rim-light'
      } ${className}`}
    >
      <div aria-hidden="true" className="card-3d-reflect-sheen" />
      <div aria-hidden="true" className="card-3d-reflect-sweep" />
      <div className="relative z-10 h-full" style={{ transformStyle: 'preserve-3d' }}>
        {children}
      </div>
    </div>
  );
}
