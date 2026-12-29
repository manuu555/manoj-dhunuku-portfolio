import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AboutSection } from '../components/AboutSection';
import { ContactSection } from '../components/ContactSection';
import { FaqSection } from '../components/FaqSection';
import { HeroSection } from '../components/HeroSection';
import { ProjectsSection } from '../components/ProjectsSection';
import { SkillsSection } from '../components/SkillsSection';
import { TaglineRevealSection } from '../components/TaglineRevealSection';
import { TimelineSection } from '../components/TimelineSection';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { scrollToSection } from '../lib/smoothScroll';
import { isVeilRevealed } from '../lib/veilCoordinator';

const RECEDE_SCALE = 0.92;
const RECEDE_SHADE = 0.44;

export function HomePage() {
  const { hash } = useLocation();
  const reducedMotion = useReducedMotionPreference();

  const heroInnerRef = useRef<HTMLDivElement>(null);
  const heroShadeRef = useRef<HTMLDivElement>(null);

  const aboutStickyRef = useRef<HTMLDivElement>(null);
  const aboutInnerRef = useRef<HTMLDivElement>(null);
  const aboutShadeRef = useRef<HTMLDivElement>(null);

  const projectsAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const frame = window.requestAnimationFrame(() => {
      if (!isVeilRevealed()) {
        const el = document.getElementById(id);
        el?.scrollIntoView({ behavior: 'auto' });
        return;
      }
      scrollToSection(id);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash]);

  // 2-Stage Sticky Stack:
  // 1) Page 1 (Hero) pins & recedes as Page 2 (About) rises over it.
  // 2) Page 2 (About) pins once its full height clears & recedes cleanly as Page 3 (Projects) rises over it.
  useEffect(() => {
    const heroInner = heroInnerRef.current;
    const heroShade = heroShadeRef.current;
    const aboutSticky = aboutStickyRef.current;
    const aboutInner = aboutInnerRef.current;
    const aboutShade = aboutShadeRef.current;
    const projectsNext = projectsAnchorRef.current;

    if (!heroInner || !heroShade || !aboutSticky || !aboutInner || !aboutShade || !projectsNext) {
      return;
    }

    if (reducedMotion) {
      heroInner.style.transform = '';
      heroInner.style.visibility = 'visible';
      heroShade.style.opacity = '0';
      aboutSticky.style.top = '0px';
      aboutInner.style.transform = '';
      aboutInner.style.visibility = 'visible';
      aboutShade.style.opacity = '0';
      return;
    }

    let rafId = 0;

    const updateStickyTop = () => {
      const view = window.innerHeight || 1;
      const aboutHeight = aboutInner.offsetHeight;
      // Pin at top if it fits viewport; otherwise pin when its bottom hits viewport bottom
      const safeTop = Math.min(0, view - aboutHeight);
      aboutSticky.style.top = `${safeTop}px`;
    };

    const apply = () => {
      rafId = 0;
      const view = window.innerHeight || 1;
      const shrink = 1 - RECEDE_SCALE;

      // Stage 1: Hero recedes under rising About deck
      const aboutTop = aboutSticky.getBoundingClientRect().top;
      const p1 = Math.min(1, Math.max(0, 1 - aboutTop / view));
      if (p1 > 0.002 && shrink > 0) {
        heroInner.style.transform = `scale(${(1 - shrink * p1).toFixed(4)})`;
        heroInner.style.willChange = 'transform';
      } else {
        heroInner.style.transform = '';
        heroInner.style.willChange = '';
      }
      heroShade.style.opacity = String(Number((RECEDE_SHADE * p1).toFixed(3)));
      heroInner.style.visibility = p1 >= 1 ? 'hidden' : 'visible';

      // Stage 2: About recedes smoothly under rising Page 3 Matte Slate folio
      const projectsTop = projectsNext.getBoundingClientRect().top;
      const p2 = Math.min(1, Math.max(0, 1 - projectsTop / view));
      if (p2 > 0.002 && shrink > 0) {
        aboutInner.style.transform = `scale(${(1 - shrink * p2).toFixed(4)})`;
        aboutInner.style.willChange = 'transform';
      } else {
        aboutInner.style.transform = '';
        aboutInner.style.willChange = '';
      }
      aboutShade.style.opacity = String(Number((0.24 * p2).toFixed(3)));
      aboutInner.style.visibility = p2 >= 1 ? 'hidden' : 'visible';
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(apply);
    };

    updateStickyTop();
    apply();

    const ro = new ResizeObserver(() => {
      updateStickyTop();
      schedule();
    });
    ro.observe(aboutInner);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      heroInner.style.transform = '';
      heroInner.style.visibility = 'visible';
      heroShade.style.opacity = '0';
      aboutInner.style.transform = '';
      aboutInner.style.visibility = 'visible';
      aboutShade.style.opacity = '0';
    };
  }, [reducedMotion]);

  return (
    <main id="main-content">
      {/* Unified 3-Layer Studio Sticky Stack: Hero -> About -> Selected Work */}
      <div className="relative bg-carbon">
        <div className="sticky top-0 z-0">
          <div ref={heroInnerRef} className="origin-center">
            <HeroSection />
          </div>
          <div
            ref={heroShadeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-carbon opacity-0"
          />
        </div>

        <div ref={aboutStickyRef} className="sticky z-10">
          <div ref={aboutInnerRef} className="origin-center">
            <AboutSection />
          </div>
          <div
            ref={aboutShadeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-carbon opacity-0"
          />
        </div>

        <div ref={projectsAnchorRef} className="relative z-20">
          <ProjectsSection />
        </div>
      </div>

      <TaglineRevealSection />
      <SkillsSection />
      <div className="journey-faq-stage relative overflow-x-clip rounded-t-[2.25rem]">
        <TimelineSection />
        <FaqSection />
      </div>
      <ContactSection />
    </main>
  );
}
