import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let tickerHandler: ((time: number) => void) | null = null;

export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined' || lenisInstance) {
    return () => undefined;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    return () => undefined;
  }

  const lenis = new Lenis({
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.35,
  });
  lenisInstance = lenis;

  lenis.on('scroll', ScrollTrigger.update);

  tickerHandler = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerHandler);
  gsap.ticker.lagSmoothing(0);

  return () => {
    if (tickerHandler) {
      gsap.ticker.remove(tickerHandler);
      tickerHandler = null;
    }
    lenis.off('scroll', ScrollTrigger.update);
    lenis.destroy();
    lenisInstance = null;
  };
}

export function stopScroll(): void {
  lenisInstance?.stop();
  const root = document.documentElement;
  const scrollbarWidth = window.innerWidth - root.clientWidth;
  if (scrollbarWidth > 0) {
    document.body.style.paddingRight = `${scrollbarWidth}px`;
  }
  root.style.overflowY = 'hidden';
}

export function startScroll(): void {
  const root = document.documentElement;
  root.style.removeProperty('overflow-y');
  document.body.style.removeProperty('padding-right');
  lenisInstance?.start();
}

export function scrollToSection(id: string): void {
  if (id === 'hero') {
    scrollToY(0, 1.0);
    return;
  }

  const el = document.getElementById(id);
  if (!el) return;

  if (lenisInstance) {
    lenisInstance.scrollTo(el, { duration: 1.0 });
    return;
  }
  el.scrollIntoView({ behavior: 'smooth' });
}

export function scrollToY(top: number, duration = 0.85): void {
  const safeTop = Math.max(0, Math.round(top));
  if (lenisInstance) {
    lenisInstance.scrollTo(safeTop, duration <= 0 ? { immediate: true } : { duration });
    return;
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({
    top: safeTop,
    behavior: duration <= 0 || reducedMotion ? 'auto' : 'smooth',
  });
}
