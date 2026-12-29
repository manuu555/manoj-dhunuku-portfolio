import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  DEFAULT_PARAMS,
  HeroWebGLScene,
  fitSubjectToBox,
} from '../lib/heroWebGLScene';

export interface HeroSceneHandle {
  beginRise: () => void;
  replayEntrance: () => void;
  replayBurn: () => void;
}

interface HeroScene3DProps {
  sectionRef: RefObject<HTMLElement | null>;
  boxRef: RefObject<HTMLDivElement | null>;
  onReady: () => void;
  onHandle?: (handle: HeroSceneHandle | null) => void;
  onReplayEntrance?: () => void;
}

function HeroFallbackVisual() {
  return (
    <div className="flex h-full w-full items-end justify-center overflow-hidden">
      <img
        src="/assets/hero/person-diffuse.jpg"
        alt="Dhunuku Manoj portrait"
        className="h-[82%] max-h-[680px] w-auto object-contain opacity-90"
      />
    </div>
  );
}

export function HeroScene3D({
  sectionRef,
  boxRef,
  onReady,
  onHandle,
  onReplayEntrance,
}: HeroScene3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const onReplayRef = useRef(onReplayEntrance);
  useEffect(() => {
    onReplayRef.current = onReplayEntrance;
  }, [onReplayEntrance]);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const section = sectionRef.current;
    if (!canvas || !container || !section) return;

    let scene: HeroWebGLScene;
    try {
      scene = new HeroWebGLScene(canvas);
    } catch {
      setWebglFailed(true);
      onReady();
      return;
    }

    onHandle?.({
      beginRise: () => scene.beginRise(),
      replayEntrance: () => scene.replayEntrance(),
      replayBurn: () => scene.replayBurn(),
    });

    scene.onReady = () => {
      onReady();
    };

    const applyFit = () => {
      if (!container) return;
      const box = boxRef.current;
      const hasBox = Boolean(box && box.offsetParent !== null);
      const s = section.getBoundingClientRect();
      const b = box ? box.getBoundingClientRect() : s;
      const fitted = hasBox
        ? fitSubjectToBox(
            DEFAULT_PARAMS,
            { top: b.top - s.top, height: b.height },
            container.clientHeight,
          )
        : null;

      const isTouchOnly = window.matchMedia('(hover: none)').matches;
      scene.setParams({
        ...DEFAULT_PARAMS,
        ...fitted,
        ...(isTouchOnly
          ? { autoSweepAmount: 0, introDuration: 2.2, burnStart: 0.08 }
          : {}),
        ...(scene.tier.reveal
          ? {}
          : { autoSweepAmount: 0, introDuration: 1.8, burnStart: 0.05 }),
      });
    };

    const syncSize = () => {
      scene.resize(container.clientWidth, container.clientHeight);
      applyFit();
    };
    syncSize();

    let lastWidth = container.clientWidth;
    let resizeRaf = 0;

    const ro = new ResizeObserver(() => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        const w = container.clientWidth;
        if (scene.tier.coarsePointer && w === lastWidth) return;
        const widthChanged = w !== lastWidth;
        lastWidth = w;
        if (widthChanged) scene.retune();
        syncSize();
      });
    });
    ro.observe(container);

    const coarseMq = window.matchMedia('(hover: none) and (pointer: coarse)');
    let pointerAttached = false;

    const onPointerMove = (e: PointerEvent) => {
      scene.setPointer(
        (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
        (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1,
      );
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      scene.setPointer(
        (touch.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
        (touch.clientY / Math.max(window.innerHeight, 1)) * 2 - 1,
      );
    };

    const syncPointerBinding = () => {
      if (scene.tier.pointerEnabled && !pointerAttached) {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: true });
        pointerAttached = true;
      } else if (!scene.tier.pointerEnabled && pointerAttached) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('touchmove', onTouchMove);
        pointerAttached = false;
      }
    };
    syncPointerBinding();

    const onPointerCapabilityChange = () => {
      scene.retune();
      syncPointerBinding();
      applyFit();
    };
    coarseMq.addEventListener('change', onPointerCapabilityChange);

    let inView = true;
    let trailingFrames = 0;
    let hasLeftHero = false;
    let rafId = 0;
    let lastDraw = 0;

    const checkReturnToHero = () => {
      const heroHeight = Math.max(section.offsetHeight, window.innerHeight, 1);
      const leaveThreshold = Math.min(heroHeight * 0.65, window.innerHeight * 0.72);
      const returnThreshold = Math.min(heroHeight * 0.16, 120);

      if (window.scrollY > leaveThreshold || (!inView && window.scrollY > 40)) {
        hasLeftHero = true;
        return;
      }

      if (hasLeftHero && inView && window.scrollY <= returnThreshold) {
        hasLeftHero = false;
        trailingFrames = 0;
        lastDraw = 0;
        scene.replayEntrance();
        onReplayRef.current?.();
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) trailingFrames = 10;
        checkReturnToHero();
      },
      { threshold: 0.01 },
    );
    io.observe(section);

    window.addEventListener('scroll', checkReturnToHero, { passive: true });

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);

      if (document.hidden) return;
      const pastFold = window.scrollY > window.innerHeight * 1.15;
      if ((!inView || pastFold) && trailingFrames <= 0) return;
      if ((!inView || pastFold) && trailingFrames > 0) trailingFrames--;

      const interval = scene.tier.frameInterval;
      if (interval > 0 && now - lastDraw <= interval) return;
      lastDraw = now;

      scene.update(now);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      onHandle?.(null);
      window.cancelAnimationFrame(rafId);
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      window.removeEventListener('scroll', checkReturnToHero);
      ro.disconnect();
      io.disconnect();
      coarseMq.removeEventListener('change', onPointerCapabilityChange);
      if (pointerAttached) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('touchmove', onTouchMove);
      }
      scene.dispose();
    };
  }, [sectionRef, boxRef, onReady, onHandle]);

  if (webglFailed) {
    return <HeroFallbackVisual />;
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden backface-hidden transform-gpu will-change-transform"
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
}
