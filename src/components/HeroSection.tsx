import { useCallback, useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, FileDown, Github, Linkedin, RotateCcw } from 'lucide-react';
import { scrollToSection } from '../lib/smoothScroll';
import {
  isVeilRevealed,
  signalVeilSceneReady,
  subscribeVeilReveal,
} from '../lib/veilCoordinator';
import { usePortfolio } from '../store/PortfolioContext';
import { HeroScene3D, type HeroSceneHandle } from './HeroScene3D';

export function HeroSection() {
  const { profile } = usePortfolio();
  const resumeHref = profile.resumePdfUrl || '/Dhunuku_Manoj_Resume.pdf';
  const sectionRef = useRef<HTMLElement>(null);
  const fitBoxRef = useRef<HTMLDivElement>(null);
  const sceneHandleRef = useRef<HeroSceneHandle | null>(null);
  const risenRef = useRef(false);

  const triggerRise = useCallback(() => {
    if (risenRef.current || !sceneHandleRef.current) return;
    risenRef.current = true;
    sceneHandleRef.current.beginRise();
  }, []);

  useEffect(() => {
    if (isVeilRevealed()) {
      triggerRise();
      return;
    }
    return subscribeVeilReveal(triggerRise);
  }, [triggerRise]);

  const handleReady = useCallback(() => {
    signalVeilSceneReady();
  }, []);

  const handleMount = useCallback(
    (handle: HeroSceneHandle | null) => {
      sceneHandleRef.current = handle;
      if (!handle) {
        risenRef.current = false;
        return;
      }
      if (isVeilRevealed()) {
        triggerRise();
      }
    },
    [triggerRise],
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="hero-cool-stage relative flex min-h-dvh flex-col justify-end overflow-hidden pt-20 text-carbon-ink md:pt-24"
    >
      {/* Full-bleed WebGL stage: rotating 3D curved skill cylinder + GPU particles + untouched portrait + 3D helmet */}
      <HeroScene3D
        sectionRef={sectionRef}
        boxRef={fitBoxRef}
        onReady={handleReady}
        onHandle={handleMount}
      />

      {/* Responsive upper-center fit box below xl matching desktop stature while keeping face unobstructed */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 z-0 h-[66%] sm:top-12 sm:h-[72%] md:h-[76%] xl:hidden"
      >
        <div
          ref={fitBoxRef}
          className="absolute inset-0"
        />
      </div>

      {/* Quiet studio vignette keeping left/right text effortless to read */}
      <div
        aria-hidden="true"
        className="hero-side-scrim pointer-events-none absolute inset-0 z-10 hidden lg:block"
      />
      <div
        aria-hidden="true"
        className="hero-bottom-ramp pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36 sm:h-44 lg:h-56"
      />

      {/* Editorial bottom-anchored foreground matching reference cinema pacing */}
      <div className="relative z-20 pb-4 pt-3 sm:pb-8 sm:pt-6 md:pb-11">
        <div className="container-shell flex flex-col justify-between gap-4 sm:gap-6 md:flex-row md:items-end md:gap-8">
          {/* Bottom-Left: Distinct Sapphire AI Highlight + Clean Primary CTA + Free Links */}
          <div className="max-w-[540px]">
            <p className="inline-flex items-center gap-2 text-xs font-medium text-carbon-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-blazer" aria-hidden="true" />
              <span>Hi, I&apos;m {profile.displayName.split(' ')[0] || 'Manoj'}</span>
            </p>

            <h1
              className="mt-1.5 text-carbon-ink sm:mt-3"
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(2.05rem, 6.2vw, 4.25rem)',
                lineHeight: 1.03,
                letterSpacing: '-0.025em',
                fontWeight: 500,
              }}
            >
              <span className="block">Full-stack &amp;</span>
              <span className="block">
                <span className="hero-ai-word">AI</span> Developer
              </span>
            </h1>

            {/* Single Signature Pill CTA + Clean Free Icon Text Links */}
            <div className="mt-3.5 flex flex-col items-start gap-2.5 sm:mt-6 sm:gap-4">
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('projects');
                }}
                className="hero-ivory-cta group inline-flex h-11 items-center gap-3 whitespace-nowrap rounded-full p-1 pr-5 text-sm font-medium no-underline sm:h-12 sm:p-1.5 sm:pr-6"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-carbon text-carbon-ink transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
                </span>
                <span>See my work</span>
              </a>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-carbon-secondary sm:gap-5">
                <a
                  href={resumeHref}
                  download="Dhunuku_Manoj_Resume.pdf"
                  className="group relative inline-flex items-center gap-1.5 whitespace-nowrap py-1 text-carbon-ink no-underline transition-colors duration-200 hover:text-blazer"
                >
                  <FileDown className="h-3.5 w-3.5 text-blazer" strokeWidth={1.7} />
                  <span>Resume</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-blazer transition-transform duration-200 group-hover:scale-x-100"
                  />
                </a>

                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className="group relative inline-flex items-center gap-1.5 whitespace-nowrap py-1 no-underline transition-colors duration-200 hover:text-carbon-ink"
                  >
                    <Github className="h-3.5 w-3.5 text-blazer" strokeWidth={1.6} />
                    <span>GitHub</span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-blazer transition-transform duration-200 group-hover:scale-x-100"
                    />
                  </a>
                )}

                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn profile"
                    className="group relative inline-flex items-center gap-1.5 whitespace-nowrap py-1 no-underline transition-colors duration-200 hover:text-carbon-ink"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-blazer" strokeWidth={1.6} />
                    <span>LinkedIn</span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-blazer transition-transform duration-200 group-hover:scale-x-100"
                    />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => sceneHandleRef.current?.replayEntrance()}
                  aria-label="Replay 3D helmet reveal"
                  className="group relative inline-flex items-center gap-1.5 whitespace-nowrap py-1 text-carbon-muted transition-colors duration-200 hover:text-carbon-ink"
                >
                  <RotateCcw
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-90"
                    strokeWidth={1.6}
                  />
                  <span>Replay helmet</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-blazer transition-transform duration-200 group-hover:scale-x-100"
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Center Whisper Scroll Indicator */}
          <div className="hidden pb-1 xl:flex">
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="group inline-flex items-center gap-1.5 font-mono text-[11px] text-carbon-muted transition-colors duration-200 hover:text-carbon-ink"
            >
              <span>Scroll</span>
              <ArrowDown className="h-3 w-3 text-blazer transition-transform duration-200 group-hover:translate-y-0.5" strokeWidth={1.7} />
            </button>
          </div>

          {/* Bottom-Right: Quote + Artisanal Signature Flourish & Name Lockup */}
          <div className="flex max-w-full items-end justify-between gap-4 md:block md:max-w-[30ch] md:pb-1 md:text-right">
            <p className="max-w-[26ch] text-[11px] leading-relaxed text-carbon-muted sm:max-w-[30ch] sm:text-[13px] md:text-sm">
              I craft{' '}
              <span className="font-medium text-carbon-ink">calm web software</span> and{' '}
              <span className="font-medium text-carbon-ink">AI tools</span> for real clarity.
            </p>

            {/* Bespoke calligraphic vector signature + highlighted name bar */}
            <div className="flex shrink-0 flex-col items-end md:mt-3">
              <svg
                aria-hidden="true"
                viewBox="0 0 210 46"
                className="h-6 w-28 text-blazer sm:h-10 sm:w-44"
                fill="none"
              >
                <path
                  d="M10 35C16 18 22 9 28 24C31 31 37 14 45 14C50 14 48 29 56 29C63 29 66 20 73 20C79 20 76 30 85 28C93 26 98 18 106 19C113 20 110 29 119 27C128 25 136 16 144 19C149 21 142 36 136 39C131 41 135 33 147 29C164 23 184 22 198 20"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="96" cy="11" r="2.2" className="fill-carbon-ink" />
              </svg>
              <div className="mt-0.5 flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="hidden h-px w-8 bg-blazer/60 md:inline-block"
                />
                <p
                  className="text-sm font-medium tracking-tight text-carbon-ink sm:text-base"
                  style={{ fontFamily: 'var(--font-editorial)' }}
                >
                  {profile.displayName}
                </p>
              </div>
              <p className="mt-0.5 hidden font-mono text-[10px] text-blazer sm:block">
                {profile.title}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
