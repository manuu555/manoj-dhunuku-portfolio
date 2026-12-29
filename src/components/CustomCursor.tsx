import { useEffect, useRef, useState } from 'react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

type CursorMode = 'default' | 'pointer' | 'text' | 'stage3d';

export function CustomCursor() {
  const reducedMotion = useReducedMotionPreference();
  const [enabled, setEnabled] = useState(false);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }
    setEnabled(true);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const DARK_SECTIONS = ['hero', 'projects', 'skills', 'contact'];
    const isDarkUnder = (y: number): boolean => {
      for (const id of DARK_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (y >= rect.top && y <= rect.bottom) return true;
      }
      return false;
    };

    const s = {
      targetX: -140,
      targetY: -140,
      dotX: -140,
      dotY: -140,
      dotVx: 0,
      dotVy: 0,
      ringX: -140,
      ringY: -140,
      ringVx: 0,
      ringVy: 0,
      scale: 1,
      scaleV: 0,
      dotScale: 1,
      opacity: 0,
      stretch: 0,
      angleDeg: 0,
      pressed: false,
      visible: false,
      dark: true,
      mode: 'default' as CursorMode,
    };

    const resolveMode = (targetEl: HTMLElement | null): CursorMode => {
      if (!targetEl) return 'default';
      if (targetEl.closest('input, textarea, select, [contenteditable="true"]')) {
        return 'text';
      }
      if (
        targetEl.closest(
          'a[href], button:not(:disabled), [role="button"], [role="tab"], label[for], [data-cursor="interactive"]',
        )
      ) {
        return 'pointer';
      }
      if (targetEl.closest('[data-cursor="3d"]')) {
        return 'stage3d';
      }
      return 'default';
    };

    let touchHideTimer = 0;

    const showTouchAt = (x: number, y: number) => {
      if (touchHideTimer) {
        window.clearTimeout(touchHideTimer);
        touchHideTimer = 0;
      }
      s.targetX = x;
      s.targetY = y;
      s.dark = isDarkUnder(y);
      if (!s.visible || s.opacity < 0.08) {
        s.dotX = x;
        s.dotY = y;
        s.ringX = x;
        s.ringY = y;
      }
      s.visible = true;
      s.mode = 'pointer';
    };

    const scheduleTouchFade = (delayMs = 240) => {
      if (touchHideTimer) window.clearTimeout(touchHideTimer);
      touchHideTimer = window.setTimeout(() => {
        touchHideTimer = 0;
        s.visible = false;
        s.pressed = false;
      }, delayMs);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        showTouchAt(e.clientX, e.clientY);
        return;
      }
      s.targetX = e.clientX;
      s.targetY = e.clientY;
      s.dark = isDarkUnder(e.clientY);

      if (!s.visible) {
        s.dotX = e.clientX;
        s.dotY = e.clientY;
        s.ringX = e.clientX;
        s.ringY = e.clientY;
        s.visible = true;
      }

      const nextMode = resolveMode(e.target as HTMLElement | null);
      if (nextMode !== s.mode) s.mode = nextMode;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        s.pressed = true;
        showTouchAt(e.clientX, e.clientY);
        return;
      }
      s.pressed = true;
    };

    const onUp = (e: PointerEvent) => {
      s.pressed = false;
      if (e.pointerType !== 'mouse') {
        scheduleTouchFade(260);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      s.pressed = true;
      showTouchAt(t.clientX, t.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      showTouchAt(t.clientX, t.clientY);
    };

    const onTouchEnd = () => {
      s.pressed = false;
      scheduleTouchFade(260);
    };

    const onLeave = () => {
      s.visible = false;
      s.pressed = false;
    };

    const onScroll = () => {
      if (s.visible) s.dark = isDarkUnder(s.targetY);
    };

    let rafId = 0;
    let prev = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        prev = now;
        return;
      }

      const dt = Math.min(0.032, Math.max(0.002, (now - prev) / 1000));
      prev = now;

      // Damped harmonic spring physics for silky, natural inertia
      const dotStiff = 680;
      const dotDamp = 42;
      const dotAx = (s.targetX - s.dotX) * dotStiff - s.dotVx * dotDamp;
      const dotAy = (s.targetY - s.dotY) * dotStiff - s.dotVy * dotDamp;
      s.dotVx += dotAx * dt;
      s.dotVy += dotAy * dt;
      s.dotX += s.dotVx * dt;
      s.dotY += s.dotVy * dt;

      const ringStiff = 210;
      const ringDamp = 24;
      const ringAx = (s.targetX - s.ringX) * ringStiff - s.ringVx * ringDamp;
      const ringAy = (s.targetY - s.ringY) * ringStiff - s.ringVy * ringDamp;
      s.ringVx += ringAx * dt;
      s.ringVy += ringAy * dt;
      s.ringX += s.ringVx * dt;
      s.ringY += s.ringVy * dt;

      // Fluid movement stretch aligned smoothly along velocity angle
      const speed = Math.hypot(s.ringVx, s.ringVy);
      const targetStretch = s.mode === 'text' ? 0 : Math.min(0.22, speed * 0.00014);
      s.stretch += (targetStretch - s.stretch) * Math.min(1, 16 * dt);
      if (speed > 25) {
        s.angleDeg = (Math.atan2(s.ringVy, s.ringVx) * 180) / Math.PI;
      }

      const targetScale = s.pressed
        ? 0.82
        : s.mode === 'pointer'
          ? 1.48
          : s.mode === 'stage3d'
            ? 1.62
            : s.mode === 'text'
              ? 0.72
              : 1;

      const scaleAcc = (targetScale - s.scale) * 280 - s.scaleV * 26;
      s.scaleV += scaleAcc * dt;
      s.scale += s.scaleV * dt;

      const desiredDotScale = s.pressed
        ? 1.25
        : s.mode === 'pointer'
          ? 0.55
          : s.mode === 'text'
            ? 0
            : s.mode === 'stage3d'
              ? 0.75
              : 1;
      s.dotScale += (desiredDotScale - s.dotScale) * Math.min(1, 18 * dt);

      const targetOp = s.visible ? 1 : 0;
      s.opacity += (targetOp - s.opacity) * Math.min(1, 14 * dt);

      const sx = (s.scale * (1 + s.stretch)).toFixed(3);
      const sy = (s.scale * (1 - s.stretch * 0.45)).toFixed(3);
      const angle = s.stretch > 0.01 ? s.angleDeg.toFixed(1) : '0';

      const ringEl = ringRef.current;
      const dotEl = dotRef.current;
      const auraEl = auraRef.current;

      if (auraEl) {
        auraEl.style.transform = `translate3d(${s.ringX.toFixed(2)}px, ${s.ringY.toFixed(2)}px, 0) scale(${(s.scale * 1.15).toFixed(3)})`;
        auraEl.style.opacity = (s.opacity * (s.mode === 'pointer' ? 0.55 : 0.28)).toFixed(3);
      }

      if (ringEl) {
        ringEl.style.transform = `translate3d(${s.ringX.toFixed(2)}px, ${s.ringY.toFixed(2)}px, 0) rotate(${angle}deg) scale(${sx}, ${sy})`;
        ringEl.style.opacity = (s.opacity * (s.mode === 'text' ? 0.35 : 0.9)).toFixed(3);
        ringEl.dataset.mode = s.mode;
        ringEl.dataset.tone = s.dark ? 'dark' : 'light';
      }

      if (dotEl) {
        dotEl.style.transform = `translate3d(${s.dotX.toFixed(2)}px, ${s.dotY.toFixed(2)}px, 0) scale(${s.dotScale.toFixed(3)})`;
        dotEl.style.opacity = s.opacity.toFixed(3);
        dotEl.dataset.tone = s.dark ? 'dark' : 'light';
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (touchHideTimer) window.clearTimeout(touchHideTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[600]"
    >
      <div
        ref={auraRef}
        className="custom-cursor-aura fixed -left-6 -top-6 h-12 w-12 rounded-full"
        style={{ opacity: 0, willChange: 'transform, opacity' }}
      />
      <div
        ref={ringRef}
        className="custom-cursor-ring fixed -left-4 -top-4 h-8 w-8 rounded-full border transition-colors duration-200 data-[tone=dark]:border-blazer/75 data-[tone=light]:border-ink/45 data-[mode=pointer]:border-blazer data-[mode=pointer]:bg-blazer/15 data-[mode=stage3d]:border-dashed data-[mode=stage3d]:border-blazer"
        style={{ opacity: 0, willChange: 'transform, opacity' }}
      />
      <div
        ref={dotRef}
        className="fixed -left-[3px] -top-[3px] h-1.5 w-1.5 rounded-full transition-colors duration-200 data-[tone=dark]:bg-carbon-ink data-[tone=light]:bg-ink"
        style={{ opacity: 0, willChange: 'transform, opacity' }}
      />
    </div>
  );
}
