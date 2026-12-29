import { useEffect, useRef } from 'react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

interface TrailNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  dark: boolean;
}

const TRAIL_COUNT = 16;

export function CursorAmbientCanvas() {
  const reducedMotion = useReducedMotionPreference();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: width * 0.5, y: height * 0.5, active: false };
    const nodes: TrailNode[] = Array.from({ length: TRAIL_COUNT }, () => ({
      x: width * 0.5,
      y: height * 0.5,
      vx: 0,
      vy: 0,
    }));
    const waves: PulseWave[] = [];
    let trailEnergy = 0;
    let lastScrollY = window.scrollY;
    let rafId = 0;
    let idleFrames = 0;

    const isDarkUnder = (y: number): boolean => {
      const darkIds = ['hero', 'projects', 'skills', 'contact'];
      for (const id of darkIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (y >= rect.top && y <= rect.bottom) return true;
      }
      return false;
    };

    const wake = (energyBoost = 0) => {
      trailEnergy = Math.min(1, trailEnergy + energyBoost);
      idleFrames = 0;
      if (!rafId) rafId = window.requestAnimationFrame(loop);
    };

    let touchHideTimer = 0;

    const resetNodesTo = (x: number, y: number) => {
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      for (const n of nodes) {
        n.x = x;
        n.y = y;
      }
    };

    const scheduleTouchIdle = () => {
      if (touchHideTimer) window.clearTimeout(touchHideTimer);
      touchHideTimer = window.setTimeout(() => {
        touchHideTimer = 0;
        pointer.active = false;
      }, 650);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        if (touchHideTimer) {
          window.clearTimeout(touchHideTimer);
          touchHideTimer = 0;
        }
        const dist = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
        if (!pointer.active) {
          resetNodesTo(e.clientX, e.clientY);
        } else {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
        }
        wake(Math.min(0.6, dist * 0.016));
        return;
      }
      const dist = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!pointer.active) {
        resetNodesTo(e.clientX, e.clientY);
      }
      wake(Math.min(0.45, dist * 0.012));
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (touchHideTimer) {
        window.clearTimeout(touchHideTimer);
        touchHideTimer = 0;
      }
      resetNodesTo(t.clientX, t.clientY);
      wake(0.32);
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (touchHideTimer) {
        window.clearTimeout(touchHideTimer);
        touchHideTimer = 0;
      }
      const dist = Math.hypot(t.clientX - pointer.x, t.clientY - pointer.y);
      if (!pointer.active) {
        resetNodesTo(t.clientX, t.clientY);
      } else {
        pointer.x = t.clientX;
        pointer.y = t.clientY;
      }
      wake(Math.min(0.62, dist * 0.018));
    };

    const onTouchEnd = () => {
      scheduleTouchIdle();
    };

    const onScroll = () => {
      const delta = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      if (delta < 2) return;
      if (pointer.active) {
        wake(Math.min(0.5, delta * 0.004));
      }
    };

    const onClick = (e: MouseEvent) => {
      waves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 5,
        maxRadius: 48,
        alpha: 0.42,
        dark: isDarkUnder(e.clientY),
      });
      wake(0.35);
    };

    let prev = performance.now();

    const loop = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.032, Math.max(0.002, (now - prev) / 1000));
      prev = now;

      ctx.clearRect(0, 0, width, height);

      // Spring-coupled velvet chain connecting 16 nodes seamlessly
      const headEase = Math.min(1, 28 * dt);
      nodes[0].x += (pointer.x - nodes[0].x) * headEase;
      nodes[0].y += (pointer.y - nodes[0].y) * headEase;

      let movedDist = 0;
      const linkEase = Math.min(1, 24 * dt);
      for (let i = 1; i < TRAIL_COUNT; i += 1) {
        const prevNode = nodes[i - 1];
        const curNode = nodes[i];
        const dx = prevNode.x - curNode.x;
        const dy = prevNode.y - curNode.y;
        curNode.x += dx * linkEase;
        curNode.y += dy * linkEase;
        movedDist += Math.hypot(dx, dy);
      }

      trailEnergy *= Math.exp(-3.4 * dt);

      const dark = isDarkUnder(nodes[0].y);
      const baseRgb = dark ? '132, 175, 229' : '11, 110, 130';

      // Continuous smooth spline ribbon (zero square confetti specks!)
      if (pointer.active && trailEnergy > 0.02 && movedDist > 0.6) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < TRAIL_COUNT - 1; i += 1) {
          const t = 1 - i / (TRAIL_COUNT - 1);
          const a = nodes[i - 1];
          const b = nodes[i];
          const c = nodes[i + 1];
          const mid1X = (a.x + b.x) * 0.5;
          const mid1Y = (a.y + b.y) * 0.5;
          const mid2X = (b.x + c.x) * 0.5;
          const mid2Y = (b.y + c.y) * 0.5;

          ctx.beginPath();
          ctx.moveTo(mid1X, mid1Y);
          ctx.quadraticCurveTo(b.x, b.y, mid2X, mid2Y);
          ctx.strokeStyle = `rgba(${baseRgb}, ${(t * trailEnergy * 0.42).toFixed(3)})`;
          ctx.lineWidth = 0.6 + t * 2.2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Soft optical click ripples
      for (let i = waves.length - 1; i >= 0; i -= 1) {
        const wv = waves[i];
        wv.radius += (wv.maxRadius - wv.radius) * Math.min(1, 9 * dt);
        wv.alpha *= Math.exp(-4.2 * dt);
        if (wv.alpha < 0.015) {
          waves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = wv.dark
          ? `rgba(132, 175, 229, ${wv.alpha.toFixed(3)})`
          : `rgba(11, 110, 130, ${wv.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(wv.x, wv.y, wv.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (waves.length > 0 || movedDist > 0.45 || trailEnergy > 0.015 || idleFrames < 4) {
        idleFrames = movedDist > 0.45 ? 0 : idleFrames + 1;
        rafId = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('click', onClick, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (touchHideTimer) window.clearTimeout(touchHideTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onClick);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[580]"
    />
  );
}
