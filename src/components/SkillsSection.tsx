import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Move, Plus, Zap } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import { SKILL_GROUPS } from '../data/portfolioData';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import type { ExhibitId } from '../lib/museumExhibits3D';
import { scrollToY } from '../lib/smoothScroll';
import { MagneticControl } from './MagneticControl';
import { MuseumExhibit3D } from './MuseumExhibit3D';
import { SectionMarker } from './SectionMarker';
import {
  SkillsCrackOverlay,
  type ScrollFractureTargets,
} from './SkillsCrackOverlay';

const EXHIBIT_SUBTITLES: Record<ExhibitId, string> = {
  frontend: 'UI Architecture & Interfaces',
  backend: 'Server Runtimes & REST APIs',
  database: 'Structured & Document Data',
  tools: 'Applied AI, Git & Tooling',
};

function ExhibitThumbnailGlyph({ id }: { id: ExhibitId }) {
  if (id === 'frontend') {
    return (
      <svg viewBox="0 0 36 36" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <circle cx="18" cy="18" r="12" />
        <ellipse cx="18" cy="18" rx="12" ry="5" transform="rotate(32 18 18)" opacity="0.7" />
        <polygon points="18,12 23,18 18,24 13,18" fill="currentColor" stroke="none" opacity="0.85" />
      </svg>
    );
  }
  if (id === 'backend') {
    return (
      <svg viewBox="0 0 36 36" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <rect x="14" y="7" width="8" height="22" rx="2" />
        <line x1="6" y1="18" x2="30" y2="18" />
        <line x1="9" y1="12" x2="27" y2="24" opacity="0.7" />
        <line x1="9" y1="24" x2="27" y2="12" opacity="0.7" />
      </svg>
    );
  }
  if (id === 'database') {
    return (
      <svg viewBox="0 0 36 36" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <polygon points="18,6 28,27 8,27" />
        <line x1="12" y1="20" x2="24" y2="20" opacity="0.7" />
        <circle cx="18" cy="13" r="2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M18 11c3 0 5 3 5 7s-2 7-5 7-5-3-5-7 2-7 5-7Z" />
      <path d="M13 16c-5-2-9-1-9 2 2 2 6 3 9 2" />
      <path d="M23 16c5-2 9-1 9 2-2 2-6 3-9 2" />
      <circle cx="18" cy="18" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SkillsSection() {
  const reducedMotion = useReducedMotionPreference();
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageAreaRef = useRef<HTMLDivElement>(null);
  const shakeWrapperRef = useRef<HTMLDivElement>(null);
  const contentStageRef = useRef<HTMLDivElement>(null);

  const safeTopRef = useRef(0);
  const runwayRef = useRef(0);

  const [isOpen, setIsOpen] = useState(reducedMotion);
  const isOpenRef = useRef(reducedMotion);
  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const [crackEpoch, setCrackEpoch] = useState(0);
  const [activeExhibit, setActiveExhibit] = useState<ExhibitId>('frontend');
  const [inspectMode, setInspectMode] = useState(false);
  const [focusedSkillIdx, setFocusedSkillIdx] = useState(0);
  const inspectModeRef = useRef(false);
  useEffect(() => {
    inspectModeRef.current = inspectMode;
  }, [inspectMode]);

  const crackTargetsRef = useRef<ScrollFractureTargets>({
    grow: reducedMotion ? 1 : 0,
    split: reducedMotion ? 1 : 0,
    flash: 0,
    open: reducedMotion,
  });

  // Scroll-scrubbed slow vertical thunderbolt opening:
  // 1) Pre-sticky approach (92vh -> top): ignites core bolt from center outward (grow 0 -> 0.65)
  // 2) Sticky runway (0 -> 45%): bolt shoots top-to-bottom & branches outward (grow 0.65 -> 1.0)
  // 3) Sticky runway (25% -> 94%): jagged fissure slowly widens open left & right revealing #skills
  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    const stickyEl = stickyRef.current;
    if (!sectionEl || !stickyEl) return;

    if (reducedMotion) {
      sectionEl.style.minHeight = '';
      stickyEl.style.top = '';
      runwayRef.current = 0;
      safeTopRef.current = 0;
      setIsOpen(true);
      ScrollTrigger.refresh();
      return;
    }

    const measure = () => {
      const vh = window.innerHeight || 820;
      stickyEl.style.position = '';
      stickyEl.style.top = '';
      const stickyH = stickyEl.offsetHeight || vh;
      const scrollH = stickyEl.scrollHeight || stickyH;
      const canStick =
        stickyH <= Math.ceil(vh) + 16 && scrollH <= Math.ceil(vh) + 16;

      if (canStick) {
        const runway = Math.round(Math.max(440, Math.min(820, vh * 0.88)));
        runwayRef.current = runway;
        safeTopRef.current = 0;
        sectionEl.style.minHeight = `${stickyH + runway}px`;
        stickyEl.style.position = 'sticky';
        stickyEl.style.top = '0px';
      } else {
        runwayRef.current = 0;
        safeTopRef.current = 0;
        sectionEl.style.minHeight = '';
        stickyEl.style.position = 'relative';
        stickyEl.style.top = '0px';
      }
    };

    let rafId = 0;
    let lastP = 0;
    let shakeDecay = 0;
    let shakeRaf = 0;

    const applyShake = () => {
      shakeRaf = 0;
      const el = shakeWrapperRef.current;
      if (!el) return;
      if (shakeDecay < 0.04) {
        shakeDecay = 0;
        el.style.transform = '';
        return;
      }
      const now = performance.now() * 0.001;
      const sx = (Math.sin(now * 68) + Math.cos(now * 104) * 0.4) * shakeDecay * 7.5;
      const sy = (Math.cos(now * 61) + Math.sin(now * 92) * 0.4) * shakeDecay * 5.0;
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      shakeDecay *= 0.86;
      shakeRaf = window.requestAnimationFrame(applyShake);
    };

    const evaluate = () => {
      rafId = 0;
      const rect = sectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 820;
      const safeTop = safeTopRef.current;
      const runway = runwayRef.current;

      let grow = 0;
      let split = 0;
      let flash = 0;
      let openNow = false;
      let scaleProgress = 1;

      if (inspectModeRef.current) {
        grow = 1;
        split = 1;
        flash = 0;
        openNow = true;
        scaleProgress = 1;
      } else if (runway <= 0) {
        // Fallback natural scroll flow for extra-short screens so header & bottom stay reachable
        const entrySpan = Math.max(180, vh * 0.72);
        const pMobile = Math.min(1, Math.max(0, (vh * 0.9 - rect.top) / entrySpan));
        const deltaMobile = Math.abs(pMobile - lastP);
        lastP = pMobile;

        grow = Math.min(1, pMobile / 0.42);
        split = Math.min(1, Math.max(0, (pMobile - 0.36) / 0.54));
        const strikePeak = Math.exp(-Math.pow((pMobile - 0.38) / 0.08, 2));
        flash = strikePeak * 0.75 + deltaMobile * 1.6 * (pMobile < 0.75 ? 1 : 0);
        openNow = pMobile >= 0.9 || rect.top <= 96;
        scaleProgress = Math.min(1, pMobile / 0.85);
      } else {
        const p = Math.min(1, Math.max(0, (safeTop - rect.top) / runway));
        const deltaP = Math.abs(p - lastP);
        lastP = p;

        if (rect.top > safeTop) {
          // Approaching sticky lock: strike vertical bolt top-to-bottom down the closed dark curtain
          const approach = Math.min(1, Math.max(0, (vh * 0.9 - rect.top) / Math.max(120, vh * 0.9 - safeTop)));
          grow = Math.min(1, approach * 1.05);
          split = 0;
          flash = approach * 0.35;
        } else {
          // Locked inside runway: brief return-stroke peak flash, then torn jagged halves part outward
          grow = 1;
          split = Math.min(1, Math.max(0, (p - 0.08) / 0.86));
          const strikePeak = Math.exp(-Math.pow((p - 0.1) / 0.06, 2));
          flash = strikePeak * 0.8 + deltaP * 2.4 * (p < 0.65 ? 1 : 0);

          if (p > 0.08 && p < 0.68 && deltaP > 0.002) {
            shakeDecay = Math.min(0.95, shakeDecay + deltaP * 11 + strikePeak * 0.28);
            if (!shakeRaf) shakeRaf = window.requestAnimationFrame(applyShake);
          }
        }
        openNow = p >= 0.94;
        scaleProgress = Math.min(1, p / 0.88);
      }

      crackTargetsRef.current.grow = grow;
      crackTargetsRef.current.split = split;
      crackTargetsRef.current.flash = flash;
      crackTargetsRef.current.open = openNow;

      if (contentStageRef.current) {
        const sc = runway <= 0 ? 0.97 + scaleProgress * 0.03 : 0.94 + scaleProgress * 0.06;
        contentStageRef.current.style.transform = `scale(${sc.toFixed(4)})`;
      }

      if (openNow && !isOpenRef.current) {
        isOpenRef.current = true;
        setIsOpen(true);
        setCrackEpoch((c) => c + 1);
      } else if (
        !inspectModeRef.current &&
        (runway <= 0 ? rect.top > vh * 0.38 : crackTargetsRef.current.split < 0.86) &&
        isOpenRef.current
      ) {
        isOpenRef.current = false;
        setIsOpen(false);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(evaluate);
    };

    measure();
    evaluate();
    ScrollTrigger.refresh();

    const ro = new ResizeObserver(() => {
      measure();
      schedule();
    });
    ro.observe(stickyEl);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (shakeRaf) window.cancelAnimationFrame(shakeRaf);
      ro.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      sectionEl.style.minHeight = '';
      stickyEl.style.top = '';
    };
  }, [reducedMotion]);

  const scrollToRevealed = useCallback(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;
    const sectionPageTop = window.scrollY + sectionEl.getBoundingClientRect().top;
    if (runwayRef.current <= 0) {
      scrollToY(Math.max(0, sectionPageTop - 8), 0.75);
      return;
    }
    const targetY = sectionPageTop - safeTopRef.current + runwayRef.current * 0.96;
    scrollToY(targetY, 1.35);
  }, []);

  const replayScrollCrack = useCallback(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || reducedMotion) return;
    const sectionPageTop = window.scrollY + sectionEl.getBoundingClientRect().top;
    const vh = window.innerHeight || 820;
    if (runwayRef.current <= 0) {
      const startY = Math.max(0, sectionPageTop - vh * 0.78);
      const endY = Math.max(0, sectionPageTop);
      window.scrollTo({ top: startY, behavior: 'auto' });
      window.setTimeout(() => {
        scrollToY(endY, 1.15);
      }, 60);
      return;
    }
    const startY = Math.max(0, sectionPageTop - safeTopRef.current);
    const endY = sectionPageTop - safeTopRef.current + runwayRef.current * 0.96;
    window.scrollTo({ top: startY, behavior: 'auto' });
    window.setTimeout(() => {
      scrollToY(endY, 1.55);
    }, 60);
  }, [reducedMotion]);

  const activeGroupIndex = Math.max(
    0,
    SKILL_GROUPS.findIndex((g) => g.id === activeExhibit),
  );
  const activeGroup = SKILL_GROUPS[activeGroupIndex] ?? SKILL_GROUPS[0];
  const safeSkillIdx = Math.min(focusedSkillIdx, Math.max(0, activeGroup.items.length - 1));
  const activeSkill = activeGroup.items[safeSkillIdx] ?? activeGroup.items[0];
  const exhibitNumber = String(activeGroupIndex + 1).padStart(2, '0');
  const totalExhibits = String(SKILL_GROUPS.length).padStart(2, '0');

  const subtitleLabel = useMemo(
    () => EXHIBIT_SUBTITLES[activeExhibit] ?? activeGroup.summary,
    [activeExhibit, activeGroup.summary],
  );

  const handlePointerSpotlight = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !stageAreaRef.current) return;
    const rect = stageAreaRef.current.getBoundingClientRect();
    const xPct = (((e.clientX - rect.left) / Math.max(1, rect.width)) * 100).toFixed(1);
    const yPct = (((e.clientY - rect.top) / Math.max(1, rect.height)) * 100).toFixed(1);
    stageAreaRef.current.style.setProperty('--lx', `${xPct}%`);
    stageAreaRef.current.style.setProperty('--ly', `${yPct}%`);
  };

  const selectExhibit = (id: ExhibitId, openInspect: boolean) => {
    setActiveExhibit(id);
    setFocusedSkillIdx(0);
    setInspectMode(openInspect);
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      onPointerMove={handlePointerSpotlight}
      className="exhibit-stage-bg relative overflow-x-clip rounded-t-[2.25rem] border-t border-white/10"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 flex min-h-dvh flex-col justify-start overflow-x-clip pb-3 pt-14 sm:pb-6 sm:pt-18 lg:justify-center lg:pb-10 lg:pt-18"
      >
        {/* Scroll-Scrubbed Top-to-Bottom Thunderbolt Reveal pinned to visible viewport */}
        {!reducedMotion && (
          <div className="pointer-events-none absolute inset-0 z-30">
            <div className="sticky top-0 h-dvh w-full overflow-hidden">
              <SkillsCrackOverlay
                isOpen={isOpen}
                targetsRef={crackTargetsRef}
                onSkipReveal={scrollToRevealed}
              />
            </div>
          </div>
        )}

        {/* Pointer-Following Volumetric Warm Spotlight */}
        <div
          ref={stageAreaRef}
          aria-hidden="true"
          className="exhibit-pointer-glow pointer-events-none absolute inset-0 z-0"
        />

        <div ref={shakeWrapperRef} className="will-change-transform">
          <div ref={contentStageRef} className="container-shell relative z-10 will-change-transform">
            <SectionMarker index="03" label="Capabilities" tone="slate" className="!mb-2 sm:!mb-4" />

            <div className="mt-1 grid grid-cols-1 items-center gap-2.5 sm:mt-4 sm:gap-6 lg:grid-cols-12 lg:gap-10">
              {/* Left / Center: Interactive 3D Artifact Gallery Stage */}
              <div className="relative lg:col-span-7">
                <MuseumExhibit3D
                  activeExhibit={activeExhibit}
                  skillIndex={safeSkillIdx}
                  inspecting={inspectMode}
                  crackEpoch={crackEpoch}
                />

                {/* Bottom Stage Counter + Drag-to-Rotate + Replay Crack */}
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 font-mono text-xs text-slate-secondary sm:mt-2 sm:gap-3 sm:pt-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-blazer">{exhibitNumber}</span>
                    <span aria-hidden="true">/</span>
                    <span>{totalExhibits}</span>
                    <span aria-hidden="true" className="text-white/25">/</span>
                    <span className="text-slate-ink">{activeGroup.label}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!reducedMotion && (
                      <button
                        type="button"
                        onClick={replayScrollCrack}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-secondary transition-colors duration-200 hover:border-blazer hover:text-slate-ink sm:px-3"
                      >
                        <Zap className="h-3 w-3 text-blazer" strokeWidth={1.6} />
                        <span>Replay crack</span>
                      </button>
                    )}

                    <span className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-ink sm:inline-flex">
                      <Move className="h-3 w-3 text-blazer" strokeWidth={1.6} />
                      <span>{inspectMode ? 'Drag artifact to rotate' : 'Move light & drag 3D artifact'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Exhibition Narrative + Small Interactive Toggle Cards */}
              <div className="lg:col-span-5">
                <AnimatePresence mode="wait">
                  {!inspectMode ? (
                    <motion.div
                      key="exhibit-overview"
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-2.5 sm:space-y-5 lg:space-y-6"
                    >
                      <div>
                        <p className="font-mono text-[11px] text-blazer sm:text-xs">{subtitleLabel}</p>
                        <h2
                          className="mt-0.5 text-slate-ink sm:mt-2"
                          style={{
                            fontFamily: 'var(--font-editorial)',
                            fontSize: 'clamp(1.6rem, 4.4vw, 3.5rem)',
                            lineHeight: 0.98,
                            letterSpacing: '-0.02em',
                            fontWeight: 500,
                          }}
                        >
                          The Tech
                          <br />
                          Exhibition
                        </h2>
                        <p className="mt-1.5 line-clamp-2 max-w-[44ch] text-[11px] leading-snug text-exhibit-dim sm:mt-3 sm:line-clamp-none sm:text-sm sm:leading-relaxed">
                          {activeGroup.summary} Select any small exhibit card below to rotate
                          and inspect individual technologies in detail.
                        </p>
                      </div>

                      {/* Signature Ivory-to-Sapphire Inspect Pill CTA matching Hero & Contact */}
                      <div className="flex flex-wrap items-center gap-3">
                        <MagneticControl
                          type="button"
                          strength={0.25}
                          onClick={() => setInspectMode(true)}
                          className="hero-ivory-cta group inline-flex min-h-[38px] items-center gap-2.5 whitespace-nowrap rounded-full p-1 pr-4 text-xs font-medium sm:min-h-[44px] sm:gap-3 sm:p-1.5 sm:pr-5"
                        >
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-hero-sky text-blazer transition-transform duration-300 group-hover:rotate-90 sm:h-8 sm:w-8">
                            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.8} />
                          </span>
                          <span>Inspect {activeGroup.label}</span>
                        </MagneticControl>
                      </div>

                      {/* 4 Small Frosted Glass Artifact Toggle Cards */}
                      <div className="border-t border-white/10 pt-2 sm:pt-5">
                        <p className="mb-1.5 font-mono text-[10px] text-blazer sm:mb-3 sm:text-[11px]">
                          Explore the collection
                        </p>
                        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2.5 lg:grid-cols-2">
                          {SKILL_GROUPS.map((group) => {
                            const id = group.id as ExhibitId;
                            const active = id === activeExhibit;
                            return (
                              <button
                                key={group.id}
                                type="button"
                                onMouseEnter={() => {
                                  setActiveExhibit(id);
                                  setFocusedSkillIdx(0);
                                }}
                                onClick={() => selectExhibit(id, true)}
                                aria-pressed={active}
                                className={`group flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-[border-color,background-color,transform] duration-250 hover:-translate-y-0.5 sm:gap-3 sm:px-3 sm:py-2.5 ${
                                  active
                                    ? 'border-blazer/70 bg-blazer/15 text-slate-ink'
                                    : 'border-white/12 bg-white/[0.03] text-slate-secondary hover:border-blazer/45 hover:text-slate-ink'
                                }`}
                              >
                                <span
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-200 sm:h-10 sm:w-10 ${
                                    active
                                      ? 'bg-blazer/20 text-blazer'
                                      : 'bg-white/[0.05] text-blazer/85 group-hover:text-blazer'
                                  }`}
                                >
                                  <ExhibitThumbnailGlyph id={id} />
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-xs font-semibold text-slate-ink">
                                    {group.label}
                                  </span>
                                  <span className="block font-mono text-[10px] text-slate-muted">
                                    {group.items.length} tools
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="exhibit-inspect"
                      initial={reducedMotion ? false : { opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                      transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-3 sm:space-y-5"
                    >
                      <button
                        type="button"
                        onClick={() => setInspectMode(false)}
                        className="group inline-flex min-h-[36px] items-center gap-2 whitespace-nowrap font-mono text-xs text-brass transition-colors duration-200 hover:text-brass-bright"
                      >
                        <ArrowLeft
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1"
                          strokeWidth={1.8}
                        />
                        <span>Collection</span>
                      </button>

                      <div>
                        <p className="font-mono text-xs text-brass">
                          {exhibitNumber} <span aria-hidden="true">/</span> {subtitleLabel}
                        </p>
                        <h2
                          className="mt-1.5 text-exhibit-bone"
                          style={{
                            fontFamily: 'var(--font-editorial)',
                            fontSize: 'clamp(2rem, 3.2vw, 3rem)',
                            lineHeight: 1.02,
                            letterSpacing: '-0.02em',
                            fontWeight: 500,
                          }}
                        >
                          {activeGroup.label}
                        </h2>
                      </div>

                      {/* Active Skill Focus Card */}
                      <div className="journey-blazer-card rounded-2xl p-3.5 sm:p-5">
                        <div className="flex items-baseline justify-between gap-2 font-mono text-[11px] text-blazer">
                          <span>{activeSkill.role}</span>
                          <span>
                            {String(safeSkillIdx + 1).padStart(2, '0')} / {String(activeGroup.items.length).padStart(2, '0')}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-xl font-semibold text-slate-ink">
                          {activeSkill.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-secondary">
                          {activeSkill.context}
                        </p>
                      </div>

                      {/* Interactive Small Technology Nested Capsule Toggles */}
                      <div>
                        <p className="mb-2.5 font-mono text-[11px] text-slate-muted">
                          Toggle technology
                        </p>
                        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-white/12 bg-white/[0.04] p-1.5">
                          {activeGroup.items.map((item, idx) => {
                            const isSelected = idx === safeSkillIdx;
                            return (
                              <button
                                key={item.name}
                                type="button"
                                onClick={() => setFocusedSkillIdx(idx)}
                                aria-pressed={isSelected}
                                className={`relative min-h-[32px] whitespace-nowrap rounded-xl px-3.5 py-1 text-xs font-medium transition-colors duration-200 ${
                                  isSelected
                                    ? 'font-semibold text-carbon'
                                    : 'text-slate-secondary hover:text-slate-ink'
                                }`}
                              >
                                {isSelected && (
                                  <motion.span
                                    layoutId="skills-tech-pill"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                    className="absolute inset-0 rounded-xl bg-blazer"
                                  />
                                )}
                                <span className="relative z-10">{item.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Bottom Exhibit Nested Quick-Switcher Toggles */}
                      <div className="border-t border-white/10 pt-4">
                        <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] p-1">
                          {SKILL_GROUPS.map((group, idx) => {
                            const id = group.id as ExhibitId;
                            const current = id === activeExhibit;
                            return (
                              <button
                                key={group.id}
                                type="button"
                                onClick={() => selectExhibit(id, true)}
                                className={`relative whitespace-nowrap rounded-full px-3 py-1 font-mono text-[11px] transition-colors duration-200 ${
                                  current
                                    ? 'text-slate-ink'
                                    : 'text-slate-muted hover:text-slate-ink'
                                }`}
                              >
                                {current && (
                                  <motion.span
                                    layoutId="skills-group-pill"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                    className="absolute inset-0 rounded-full border border-blazer/55 bg-blazer/18"
                                  />
                                )}
                                <span className="relative z-10">
                                  0{idx + 1} {group.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
