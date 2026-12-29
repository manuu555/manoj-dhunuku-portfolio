import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderPlus,
  Github,
  Pencil,
  X,
} from 'lucide-react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { scrollToY, startScroll, stopScroll } from '../lib/smoothScroll';

gsap.registerPlugin(ScrollTrigger);
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { usePortfolio } from '../store/PortfolioContext';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';
import { MagneticControl } from './MagneticControl';
import { ProjectScreenMock } from './ProjectScreenMock';
import { ProjectsStage3D } from './ProjectsStage3D';

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'AI / ML',
  'Full-Stack',
  'Frontend',
  '3D Web',
];

export function ProjectsSection() {
  const { projects } = usePortfolio();
  const showLocalStudio = import.meta.env.DEV;
  const reducedMotion = useReducedMotionPreference();

  const [filter, setFilter] = useState<'All' | ProjectCategory>('All');
  const [selectedId, setSelectedId] = useState<string>(projects[0]?.id ?? '');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const safeTopRef = useRef(0);
  const extraScrollRef = useRef(0);
  const currentFloatRef = useRef(0);
  const targetFloatRef = useRef(0);
  const velocityRef = useRef(0);
  const activeIdxRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const anchorResetTopRef = useRef<number | null>(null);
  const springToIndexRef = useRef<((idx: number) => void) | null>(null);

  const filtered = useMemo(
    () => (filter === 'All' ? projects : projects.filter((p) => p.category === filter)),
    [filter, projects],
  );
  const filteredKey = useMemo(
    () => filtered.map((p) => p.id).join('|'),
    [filtered],
  );
  const isSingleMode = filter !== 'All';
  const isSingleModeRef = useRef(isSingleMode);
  isSingleModeRef.current = isSingleMode;
  const filteredRef = useRef(filtered);
  filteredRef.current = filtered;
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;

  const count = filtered.length;

  useEffect(() => {
    if (!filtered.length) {
      setActiveIndex(0);
      activeIdxRef.current = 0;
      currentFloatRef.current = 0;
      targetFloatRef.current = 0;
      velocityRef.current = 0;
      return;
    }
    const existingIdx = filtered.findIndex((p) => p.id === selectedIdRef.current);
    if (existingIdx === -1) {
      setSelectedId(filtered[0].id);
      setActiveIndex(0);
      activeIdxRef.current = 0;
      currentFloatRef.current = 0;
      targetFloatRef.current = 0;
      velocityRef.current = 0;
    } else if (reducedMotion || count <= 1 || isSingleMode) {
      setActiveIndex(existingIdx);
      activeIdxRef.current = existingIdx;
      currentFloatRef.current = existingIdx;
      targetFloatRef.current = existingIdx;
      velocityRef.current = 0;
    }
  }, [filtered, reducedMotion, count, isSingleMode]);

  useEffect(() => {
    if (!modalProject) return;
    stopScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      startScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalProject]);

  // Top-anchored Concave Curved Cinema Wall (zero top clipping + smooth spring scroll scrub down & up)
  const applyReelTransforms = useCallback(
    (floatIndex: number, velocity = 0, approachRatio = 0, departRatio = 0) => {
      const len = filteredRef.current.length;
      if (!len) return;

      const singleMode = isSingleModeRef.current;
      const stageEl = stageRef.current;
      if (stageEl) {
        if (singleMode) {
          stageEl.style.transform = '';
        } else {
          const pitch = -approachRatio * 3.5 + departRatio * 3;
          const liftY = approachRatio * 5 - departRatio * 4;
          const stageScale = 1 - approachRatio * 0.02 - departRatio * 0.02;
          stageEl.style.transform = `perspective(1200px) translate3d(0, ${liftY.toFixed(1)}px, 0) rotateX(${pitch.toFixed(2)}deg) scale(${stageScale.toFixed(4)})`;
        }
      }

      if (singleMode) {
        const activeIdx = Math.max(0, Math.min(len - 1, Math.round(floatIndex)));
        for (let i = 0; i < len; i += 1) {
          const el = cardRefs.current[i];
          if (!el) continue;
          const isCurrent = i === activeIdx;
          el.style.transform = isCurrent
            ? 'translate3d(-50%, 0px, 0px) scale(1)'
            : 'translate3d(-50%, 8px, -24px) scale(0.95)';
          el.style.opacity = isCurrent ? '1' : '0';
          el.style.zIndex = isCurrent ? '50' : '10';
          el.style.pointerEvents = isCurrent ? 'auto' : 'none';
          el.style.visibility = isCurrent ? 'visible' : 'hidden';
        }
        return;
      }

      const velLean = Math.max(-7, Math.min(7, velocity * 1.15));

      for (let i = 0; i < len; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const offset = i - floatIndex;
        const abs = Math.abs(offset);
        const visible = abs <= 2.15;
        const txPercent = offset * 101;
        const ty = abs * abs * 6;
        const tz = -abs * 42 + abs * abs * 8;
        const rotY = Math.max(-34, Math.min(34, -offset * 22 - velLean * 0.65));
        const rotZ = Math.max(-5, Math.min(5, -velLean * 0.28));
        const sc = Math.max(0.84, 1 - abs * 0.08);
        const op = !visible ? 0 : Math.max(0, 1 - abs * 0.2);

        el.style.transform = `translate3d(calc(-50% + ${txPercent.toFixed(2)}%), ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(Math.round(50 - abs * 10));
        el.style.pointerEvents = visible && op > 0.15 ? 'auto' : 'none';
        el.style.visibility = visible ? 'visible' : 'hidden';
      }
    },
    [],
  );

  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    const stickyEl = stickyRef.current;
    if (!sectionEl || !stickyEl) return;

    cardRefs.current.length = filtered.length;

    const alignResetScroll = () => {
      if (anchorResetTopRef.current === null) return;
      const resetY = Math.max(0, Math.round(anchorResetTopRef.current));
      anchorResetTopRef.current = null;
      window.scrollTo({ top: resetY, behavior: 'auto' });
      scrollToY(resetY, 0);
    };

    if (reducedMotion || count <= 1 || isSingleMode) {
      springToIndexRef.current = null;
      sectionEl.style.minHeight = '';
      stickyEl.style.top = '';
      extraScrollRef.current = 0;
      safeTopRef.current = 0;
      velocityRef.current = 0;
      alignResetScroll();
      const idx = Math.max(
        0,
        filteredRef.current.findIndex((p) => p.id === selectedIdRef.current),
      );
      currentFloatRef.current = idx;
      targetFloatRef.current = idx;
      activeIdxRef.current = idx;
      setActiveIndex(idx);
      applyReelTransforms(idx, 0, 0, 0);
      ScrollTrigger.refresh();
      return;
    }

    let rafId = 0;
    let animating = false;
    let lastTime = performance.now();
    let approachRatio = 0;
    let departRatio = 0;

    const measure = () => {
      const vh = window.innerHeight || 820;
      stickyEl.style.position = '';
      stickyEl.style.top = '';
      const stickyHeight = stickyEl.offsetHeight || vh;
      const scrollHeight = stickyEl.scrollHeight || stickyHeight;
      const fitsViewport =
        stickyHeight <= Math.ceil(vh) + 16 &&
        scrollHeight <= Math.ceil(vh) + 16;

      if (!fitsViewport) {
        extraScrollRef.current = 0;
        safeTopRef.current = 0;
        sectionEl.style.minHeight = '';
        stickyEl.style.position = 'relative';
        stickyEl.style.top = '0px';
        return;
      }

      const stepPx = Math.max(220, Math.min(440, Math.round(vh * 0.48)));
      const extra = Math.max(0, (count - 1) * stepPx);
      extraScrollRef.current = extra;
      safeTopRef.current = 0;
      sectionEl.style.minHeight = `${stickyHeight + extra}px`;
      stickyEl.style.position = 'sticky';
      stickyEl.style.top = '0px';
    };

    const syncFromScroll = () => {
      const extra = extraScrollRef.current;
      const vh = window.innerHeight || 820;
      const rect = sectionEl.getBoundingClientRect();

      if (extra <= 0) {
        approachRatio = 0;
        departRatio = 0;
        return;
      }

      const progress = Math.min(
        1,
        Math.max(0, (safeTopRef.current - rect.top) / extra),
      );
      targetFloatRef.current = progress * Math.max(0, count - 1);

      approachRatio = Math.max(
        0,
        Math.min(1, (rect.top - safeTopRef.current) / Math.max(240, vh * 0.65)),
      );
      departRatio = Math.max(
        0,
        Math.min(1, (vh - rect.bottom) / Math.max(220, vh * 0.55)),
      );
    };

    const tension = 155;
    const friction = 19;

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const diff = targetFloatRef.current - currentFloatRef.current;
      const accel = tension * diff - friction * velocityRef.current;
      velocityRef.current += accel * dt;
      currentFloatRef.current += velocityRef.current * dt;

      const settled =
        Math.abs(diff) < 0.0012 && Math.abs(velocityRef.current) < 0.002;
      if (settled) {
        currentFloatRef.current = targetFloatRef.current;
        velocityRef.current = 0;
        animating = false;
      } else {
        rafId = window.requestAnimationFrame(step);
      }

      applyReelTransforms(
        currentFloatRef.current,
        velocityRef.current,
        approachRatio,
        departRatio,
      );

      const nearest = Math.max(
        0,
        Math.min(count - 1, Math.round(currentFloatRef.current)),
      );
      if (nearest !== activeIdxRef.current) {
        activeIdxRef.current = nearest;
        setActiveIndex(nearest);
        if (filteredRef.current[nearest]) {
          setSelectedId(filteredRef.current[nearest].id);
        }
      }
    };

    const scheduleStep = () => {
      syncFromScroll();
      if (!animating) {
        animating = true;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(step);
      } else {
        applyReelTransforms(
          currentFloatRef.current,
          velocityRef.current,
          approachRatio,
          departRatio,
        );
      }
    };

    measure();
    alignResetScroll();
    syncFromScroll();
    currentFloatRef.current = targetFloatRef.current;
    velocityRef.current = 0;
    const initIdx = Math.max(
      0,
      Math.min(count - 1, Math.round(currentFloatRef.current)),
    );
    activeIdxRef.current = initIdx;
    setActiveIndex(initIdx);
    applyReelTransforms(currentFloatRef.current, 0, approachRatio, departRatio);
    ScrollTrigger.refresh();

    springToIndexRef.current = (targetIdx: number) => {
      targetFloatRef.current = Math.max(0, Math.min(count - 1, targetIdx));
      if (!animating) {
        animating = true;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(step);
      }
    };

    const ro = new ResizeObserver(() => {
      measure();
      scheduleStep();
    });
    ro.observe(stickyEl);

    window.addEventListener('scroll', scheduleStep, { passive: true });
    window.addEventListener('resize', scheduleStep, { passive: true });

    return () => {
      springToIndexRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', scheduleStep);
      window.removeEventListener('resize', scheduleStep);
      sectionEl.style.minHeight = '';
      stickyEl.style.top = '';
    };
  }, [count, filtered.length, filteredKey, isSingleMode, reducedMotion, applyReelTransforms]);

  const scrollToProject = (index: number) => {
    if (!filtered.length) return;
    const clamped = Math.max(0, Math.min(filtered.length - 1, index));

    if (reducedMotion || filtered.length <= 1 || isSingleMode) {
      const targetProject = filtered[clamped];
      if (targetProject) setSelectedId(targetProject.id);
      setActiveIndex(clamped);
      activeIdxRef.current = clamped;
      currentFloatRef.current = clamped;
      targetFloatRef.current = clamped;
      velocityRef.current = 0;
      applyReelTransforms(clamped, 0, 0, 0);
      return;
    }

    if (extraScrollRef.current <= 0) {
      if (springToIndexRef.current) {
        springToIndexRef.current(clamped);
      } else {
        const targetProject = filtered[clamped];
        if (targetProject) setSelectedId(targetProject.id);
        setActiveIndex(clamped);
        activeIdxRef.current = clamped;
        currentFloatRef.current = clamped;
        targetFloatRef.current = clamped;
        velocityRef.current = 0;
        applyReelTransforms(clamped, 0, 0, 0);
      }
      return;
    }

    const sectionEl = sectionRef.current;
    if (!sectionEl) return;
    const sectionPageTop = window.scrollY + sectionEl.getBoundingClientRect().top;
    const targetY =
      sectionPageTop -
      safeTopRef.current +
      (clamped / Math.max(1, filtered.length - 1)) * extraScrollRef.current;

    scrollToY(targetY, 0.85);
  };

  const handleFilterChange = (cat: 'All' | ProjectCategory) => {
    const nextFiltered =
      cat === 'All' ? projects : projects.filter((p) => p.category === cat);
    const sectionEl = sectionRef.current;
    if (sectionEl) {
      const rect = sectionEl.getBoundingClientRect();
      anchorResetTopRef.current = rect.top < -4 ? window.scrollY + rect.top : null;
    }
    cardRefs.current.length = nextFiltered.length;
    filteredRef.current = nextFiltered;
    isSingleModeRef.current = cat !== 'All';
    setFilter(cat);
    if (nextFiltered[0]) {
      selectedIdRef.current = nextFiltered[0].id;
      setSelectedId(nextFiltered[0].id);
    }
    setActiveIndex(0);
    activeIdxRef.current = 0;
    currentFloatRef.current = 0;
    targetFloatRef.current = 0;
    velocityRef.current = 0;
  };

  const clampedActiveIndex = Math.max(0, Math.min(Math.max(0, count - 1), activeIndex));
  const activeProject = filtered[clampedActiveIndex] ?? filtered[0] ?? null;

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="studio-cinema-stage relative overflow-x-clip rounded-t-[2.25rem] text-carbon-ink"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 flex min-h-dvh flex-col justify-between pb-2.5 pt-18 sm:pb-5 sm:pt-18 lg:pb-6 lg:pt-18"
      >
        {/* Top 3-Part Cinema Header with Animated Segmented Filter Dock */}
        <div className="container-shell relative z-30 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 font-mono text-xs text-carbon-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-blazer" aria-hidden="true" />
              <span>Selected work</span>
            </div>

            {/* Spring-Gliding Glass Category Dock */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="hidden items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] p-1 md:flex"
            >
              {CATEGORIES.map((cat) => {
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleFilterChange(cat)}
                    className={`relative whitespace-nowrap rounded-full px-3 py-1 font-mono text-[11px] transition-colors duration-200 ${active ? 'font-medium text-carbon' : 'text-carbon-muted hover:text-carbon-ink'
                      }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="projects-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-blazer"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden items-center gap-2 font-mono text-xs text-carbon-muted lg:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-blazer" aria-hidden="true" />
            <span>Now screening</span>
          </div>

          <div className="flex items-center gap-3">
            {showLocalStudio && (
              <MagneticControl as="span" strength={0.2} className="inline-flex">
                <Link
                  to="/projects/manage"
                  className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full border border-white/16 bg-white/[0.05] px-3.5 py-1 text-xs font-medium text-carbon-ink no-underline transition-colors duration-200 hover:border-blazer hover:text-blazer"
                >
                  <FolderPlus className="h-3.5 w-3.5 text-blazer" strokeWidth={1.6} />
                  <span>Add / Edit</span>
                </Link>
              </MagneticControl>
            )}

            <div
              className="flex items-baseline gap-1 tabular-nums"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              <span className="text-2xl font-medium text-carbon-ink sm:text-3xl">
                {String(clampedActiveIndex + 1).padStart(2, '0')}
              </span>
              <span className="font-mono text-xs text-carbon-muted">
                / {String(count).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Category Filter Pills (single clean horizontal row) */}
        <div
          role="tablist"
          aria-label="Filter projects"
          className="container-shell relative z-30 mt-2 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 md:hidden"
        >
          {CATEGORIES.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(cat)}
                className={`whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[11px] transition-colors duration-200 ${active
                  ? 'border-blazer bg-blazer font-medium text-carbon'
                  : 'border-white/14 bg-white/[0.04] text-carbon-muted'
                  }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {!activeProject ? (
          <div className="container-shell relative z-10 my-auto text-center">
            <p className="text-sm text-carbon-secondary">No projects match this category yet.</p>
          </div>
        ) : (
          <>
            {/* Center Panoramic Concave Curved Reel (top-anchored: zero header overlap or cut-off on mobile/tablet) */}
            <div className="relative my-auto w-full pt-1 sm:pt-2">
              <div
                aria-hidden="true"
                className="studio-cinema-floor pointer-events-none absolute inset-x-0 bottom-[-2rem] top-[56%]"
              />

              <div
                ref={stageRef}
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
                }}
                onTouchEnd={(e) => {
                  const start = touchStartRef.current;
                  touchStartRef.current = null;
                  const t = e.changedTouches[0];
                  if (!start || !t) return;
                  const dx = t.clientX - start.x;
                  const dy = t.clientY - start.y;
                  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
                    if (dx < 0 && clampedActiveIndex < count - 1) {
                      scrollToProject(clampedActiveIndex + 1);
                    } else if (dx > 0 && clampedActiveIndex > 0) {
                      scrollToProject(clampedActiveIndex - 1);
                    }
                  }
                }}
                style={{
                  perspective: '1200px',
                  transformStyle: 'preserve-3d',
                  willChange: 'transform',
                }}
                className="relative h-[clamp(220px,36dvh,276px)] w-full sm:h-[clamp(246px,40dvh,326px)] lg:h-[clamp(264px,50dvh,424px)]"
              >
                {filtered.map((item, idx) => {
                  const isCenter = idx === clampedActiveIndex;
                  const num = String(idx + 1).padStart(2, '0');
                  return (
                    <div
                      key={item.id}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      style={{
                        transformStyle: 'preserve-3d',
                        willChange: 'transform, opacity',
                        transition:
                          isSingleMode && !reducedMotion
                            ? 'opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
                            : undefined,
                      }}
                      className="absolute left-1/2 top-1 w-[min(78vw,21rem,50dvh)] sm:w-[min(58vw,27.5rem)] lg:w-[min(42vw,34.5rem,68dvh)]"
                    >
                      {/* Main 16:9 Distinct Light Editorial Frame with Intelligent Hover Glint & Pill */}
                      <button
                        type="button"
                        onClick={() => {
                          if (isCenter) {
                            setModalProject(item);
                          } else {
                            scrollToProject(idx);
                          }
                        }}
                        aria-label={
                          isCenter
                            ? `Open full details for ${item.title}`
                            : `Focus ${item.title} in center`
                        }
                        className={`group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border text-left transition-[border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:aspect-[16/9] ${isCenter
                          ? 'border-blazer/55 hover:-translate-y-0.5'
                          : 'border-white/18 hover:-translate-y-1.5 hover:border-blazer/55'
                          }`}
                      >
                        <ProjectScreenMock project={item} />

                        {/* Diagonal Glint Sweep on Card Hover */}
                        <div
                          aria-hidden="true"
                          className="studio-card-hover-glint pointer-events-none absolute inset-0 z-10"
                        />

                        {/* Intelligent Floating Action Cue on Hover */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-3 top-3 z-20 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-carbon/82 px-2.5 py-1 font-mono text-[10px] font-medium text-carbon-ink opacity-0 transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 translate-y-1"
                        >
                          <span>{isCenter ? 'Inspect' : `Focus ${num}`}</span>
                          <ArrowUpRight className="h-3 w-3 text-blazer" strokeWidth={1.7} />
                        </span>
                      </button>

                      {/* Crisp Bottom-Pinned Upside-Down Mirror Reflection on Glossy Studio Floor */}
                      <div
                        aria-hidden="true"
                        className="studio-mirror-clip pointer-events-none relative mt-[2px] h-[clamp(44px,7.5dvh,64px)] w-full select-none overflow-hidden rounded-xl opacity-85 blur-[0.2px] sm:h-18 lg:h-[clamp(62px,10dvh,96px)]"
                      >
                        <div
                          style={{
                            transform: 'scaleY(-1)',
                            transformOrigin: 'bottom center',
                          }}
                          className="absolute inset-x-0 bottom-full aspect-[16/10] w-full overflow-hidden rounded-xl sm:aspect-[16/9]"
                        >
                          <ProjectScreenMock project={item} isReflection />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom 3-Column Cinema Controls: Editorial Title | Smart Dots & Prev/Next | Magnetic Flood CTA */}
            <div className="container-shell relative z-30">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-1 items-end gap-2.5 pt-1 sm:gap-4 sm:pt-2 lg:grid-cols-12 lg:gap-5"
                >
                  {/* Left: Mono Category + Editorial Serif Title */}
                  <div className="lg:col-span-4">
                    <p className="font-mono text-[11px] text-blazer">
                      {activeProject.category} <span aria-hidden="true">/</span> {activeProject.status}
                    </p>
                    <h3
                      className="mt-0.5 text-xl font-normal tracking-tight text-carbon-ink sm:mt-1 sm:text-2xl lg:text-[clamp(1.65rem,2.4vw,2.35rem)] lg:leading-[1.04]"
                      style={{ fontFamily: 'var(--font-editorial)' }}
                    >
                      {activeProject.title}
                    </h3>
                  </div>

                  {/* Center: Concise Summary + Magnetic Stepper & Interactive Index Dots */}
                  <div className="lg:col-span-5">
                    <p className="line-clamp-2 max-w-[46ch] text-xs leading-relaxed text-carbon-secondary sm:text-sm">
                      {activeProject.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-3 sm:gap-2.5">
                      <div className="flex items-center gap-1.5">
                        <MagneticControl
                          type="button"
                          strength={0.25}
                          onClick={() => scrollToProject(clampedActiveIndex - 1)}
                          disabled={clampedActiveIndex <= 0}
                          aria-label="Previous project"
                          className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/16 bg-white/[0.04] text-carbon-secondary transition-[border-color,background-color,color] duration-200 hover:border-blazer hover:bg-blazer hover:text-carbon disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
                        >
                          <ChevronLeft
                            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                            strokeWidth={1.7}
                          />
                        </MagneticControl>

                        <MagneticControl
                          type="button"
                          strength={0.25}
                          onClick={() => scrollToProject(clampedActiveIndex + 1)}
                          disabled={clampedActiveIndex >= count - 1}
                          aria-label="Next project"
                          className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/16 bg-white/[0.04] text-carbon-secondary transition-[border-color,background-color,color] duration-200 hover:border-blazer hover:bg-blazer hover:text-carbon disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
                        >
                          <ChevronRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                            strokeWidth={1.7}
                          />
                        </MagneticControl>
                      </div>

                      <div
                        className="flex items-center gap-1.5"
                        role="navigation"
                        aria-label="Select project slide"
                      >
                        {filtered.map((item, idx) => {
                          const isCurrent = idx === clampedActiveIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => scrollToProject(idx)}
                              aria-label={`Jump to ${item.title}`}
                              aria-current={isCurrent ? 'step' : undefined}
                              className={`h-7 rounded-full border px-2.5 font-mono text-[10px] transition-[border-color,background-color,color,transform] duration-200 hover:-translate-y-0.5 ${isCurrent
                                ? 'border-blazer bg-blazer font-semibold text-carbon'
                                : 'border-white/14 bg-white/[0.03] text-carbon-muted hover:border-blazer/50 hover:text-carbon-ink'
                                }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right: Magnetic Studio Action Pills + Signature Blazer Flood Primary CTA */}
                  <div className="flex flex-wrap items-center gap-2.5 lg:col-span-3 lg:justify-end">
                    {activeProject.liveUrl && (
                      <MagneticControl as="span" strength={0.22} className="inline-flex">
                        <a
                          href={activeProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative inline-flex min-h-[40px] items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full bg-carbon-ink px-4 py-1.5 font-mono text-[11px] font-semibold text-carbon no-underline transition-colors duration-200 hover:bg-blazer"
                        >
                          <ExternalLink
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110"
                            strokeWidth={1.7}
                          />
                          <span>Live Demo</span>
                        </a>
                      </MagneticControl>
                    )}

                    {activeProject.githubUrl && (
                      <MagneticControl as="span" strength={0.22} className="inline-flex">
                        <a
                          href={activeProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-white/18 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] text-carbon-ink no-underline transition-[border-color,background-color,color] duration-200 hover:border-blazer hover:bg-white/[0.1] hover:text-blazer"
                        >
                          <Github className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>GitHub</span>
                        </a>
                      </MagneticControl>
                    )}

                    <MagneticControl
                      type="button"
                      strength={0.28}
                      onClick={() => setModalProject(activeProject)}
                      className="group relative inline-flex min-h-[40px] items-center gap-2 overflow-hidden whitespace-nowrap rounded-full border border-blazer/45 bg-white/[0.05] px-5 py-1.5 font-mono text-[11px] font-medium text-carbon-ink transition-[border-color,color] duration-250 hover:border-blazer hover:text-carbon"
                    >
                      <span
                        aria-hidden="true"
                        className="studio-btn-flood pointer-events-none absolute inset-0 bg-blazer"
                      />
                      <span className="relative z-10">View project</span>
                      <ArrowUpRight
                        className="relative z-10 h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.8}
                      />
                    </MagneticControl>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        )}
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {modalProject && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-0 z-[580] overflow-y-auto bg-carbon/80"
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-modal-title"
                onClick={() => setModalProject(null)}
              >
                <div
                  style={{ perspective: '1200px' }}
                  className="flex min-h-full w-full items-center justify-center p-4 sm:p-6 md:p-8"
                >
                  <motion.div
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: 34, scale: 0.94, rotateX: 5 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 20, scale: 0.96, rotateX: 3 }
                    }
                    transition={
                      reducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 320, damping: 28, mass: 0.88 }
                    }
                    onClick={(e) => e.stopPropagation()}
                    className="flex max-h-[calc(100dvh-3rem)] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] bg-cream-paper text-ink shadow-2xl sm:max-h-[calc(100dvh-4rem)]"
                  >
                    <div className="shrink-0 border-b border-ink/10 bg-slate-stage px-6 py-5 text-slate-ink sm:px-7">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-mono text-xs text-blazer">
                            {modalProject.category} ({modalProject.status})
                          </p>
                          <h3
                            id="project-modal-title"
                            className="mt-1 text-xl font-bold tracking-tight text-slate-ink sm:text-2xl"
                          >
                            {modalProject.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-secondary sm:text-sm">
                            {modalProject.subtitle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setModalProject(null)}
                          aria-label="Close project details"
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/16 bg-slate-raised text-slate-ink transition-[background-color,border-color,color,transform] duration-200 hover:rotate-90 hover:border-blazer hover:bg-blazer hover:text-slate-stage"
                        >
                          <X className="h-4 w-4" strokeWidth={1.7} />
                        </button>
                      </div>
                    </div>

                    <div
                      data-lenis-prevent
                      className="flex-1 overflow-y-auto px-6 py-5 sm:px-7 sm:py-6"
                    >
                      {modalProject.screenshotUrl ? (
                        <div className="mb-5 overflow-hidden rounded-2xl border border-cream-rule bg-paper-sheet">
                          <img
                            src={modalProject.screenshotUrl}
                            alt={`${modalProject.title} preview`}
                            className="max-h-56 w-full object-cover object-top"
                          />
                        </div>
                      ) : (
                        <div className="mb-5 overflow-hidden rounded-2xl bg-slate-stage">
                          <ProjectsStage3D
                            variant={modalProject.previewVariant}
                            projectTitle={modalProject.title}
                            projectCategory={modalProject.category}
                            techStack={modalProject.techStack}
                            className="h-44 w-full"
                          />
                        </div>
                      )}

                      <p className="text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                        {modalProject.description}
                      </p>

                      <div className="mt-5">
                        <h4 className="font-mono text-xs font-medium text-accent">
                          Key Highlights
                        </h4>
                        <ul className="mt-2.5 space-y-2 text-sm text-ink">
                          {modalProject.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2.5">
                              <span
                                className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent"
                                aria-hidden="true"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 border-t border-cream-rule pt-4">
                        <h4 className="font-mono text-xs font-medium text-muted">
                          Tech Stack
                        </h4>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {modalProject.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="inline-flex items-center rounded-full bg-cream-surface px-3 py-1 font-mono text-[11px] font-medium text-ink"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-cream-rule bg-cream-paper px-6 py-4 sm:px-7">
                      <div className="flex flex-wrap gap-2.5">
                        {modalProject.liveUrl && (
                          <a
                            href={modalProject.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-full bg-slate-stage px-5 py-1.5 text-xs font-semibold text-slate-ink no-underline transition-colors duration-200 hover:bg-blazer hover:text-slate-stage"
                          >
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
                            <span>Open Live Demo</span>
                          </a>
                        )}

                        {modalProject.githubUrl && (
                          <a
                            href={modalProject.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-full border border-cream-rule bg-paper-sheet px-4 py-1.5 text-xs font-medium text-ink no-underline transition-colors duration-200 hover:border-ink"
                          >
                            <Github className="h-3.5 w-3.5" strokeWidth={1.6} />
                            <span>View Repository</span>
                          </a>
                        )}
                      </div>

                      {showLocalStudio && (
                        <Link
                          to={`/projects/manage?edit=${encodeURIComponent(modalProject.id)}`}
                          onClick={() => setModalProject(null)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-secondary no-underline transition-colors duration-200 hover:text-accent"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>Edit / Delete</span>
                        </Link>
                      )}
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
