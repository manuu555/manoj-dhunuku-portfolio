import { useEffect, useRef } from 'react';
import { ArrowRight, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { scrollToSection } from '../lib/smoothScroll';
import { usePortfolio } from '../store/PortfolioContext';
import { AboutReflect3D } from './AboutReflect3D';
import { ChequeredDissolve } from './ChequeredDissolve';
import { HairlineStackFigure } from './HairlineStackFigure';
import { RevealBlock, WordReveal } from './MotionPrimitives';
import { ReflectiveCard3D } from './ReflectiveCard3D';
import { SectionMarker } from './SectionMarker';

export function AboutSection() {
  const { projects, profile } = usePortfolio();
  const reducedMotion = useReducedMotionPreference();

  const portalSectionRef = useRef<HTMLDivElement>(null);
  const portalCardRef = useRef<HTMLDivElement>(null);

  // Video Page-2 Archway Effect: Arch card turns gently in 3D as viewport scrolls through it
  useEffect(() => {
    const stage = portalSectionRef.current;
    const card = portalCardRef.current;
    if (!stage || !card) return;
    if (reducedMotion) {
      card.style.transform = '';
      return;
    }

    let rafId = 0;
    let inView = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.01 },
    );
    io.observe(stage);

    const updateTurn = () => {
      rafId = 0;
      if (!inView && window.scrollY > window.innerHeight * 1.6) return;
      const rect = stage.getBoundingClientRect();
      const vh = window.innerHeight || 820;
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height * 0.55)));
      const rotY = -26 + progress * 44;
      const rotX = 6 - progress * 10;
      const scale = 0.94 + Math.sin(Math.min(1, progress) * Math.PI) * 0.08;
      card.style.transform = `perspective(1100px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateTurn);
    };

    updateTurn();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [reducedMotion]);

  const cgpaValue = profile.cgpa.split('/')[0] || '8.2';

  return (
    <section
      id="about"
      className="about-arch-stage relative overflow-hidden rounded-t-[2.25rem] pt-20 pb-24 text-ink shadow-2xl md:pt-28 md:pb-32"
    >
      <ChequeredDissolve />

      {/* Video Page 2 Calm Blazer-Blue Archway -> Ice White Split About */}
      <div ref={portalSectionRef} className="container-shell relative z-20">
        <SectionMarker index="01" label="Introduction" tone="dark" />

        <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Verified Credentials */}
          <div className="hidden space-y-12 text-right lg:col-span-3 lg:block">
            <RevealBlock offsetY={14} delay={40}>
              <div
                className="text-4xl font-semibold tabular-nums text-carbon-ink"
                style={{ fontFamily: 'var(--font-editorial)' }}
              >
                {cgpaValue}
              </div>
              <p className="mt-1.5 font-mono text-[11px] text-carbon-ink/85">
                CGPA out of 10 in B.Tech CSE
              </p>
            </RevealBlock>

            <RevealBlock offsetY={14} delay={110}>
              <div
                className="text-4xl font-semibold tabular-nums text-carbon-ink"
                style={{ fontFamily: 'var(--font-editorial)' }}
              >
                {projects.length}+
              </div>
              <p className="mt-1.5 font-mono text-[11px] text-carbon-ink/85">
                Full-stack &amp; AI systems built
              </p>
            </RevealBlock>
          </div>

          {/* Center Rotating Frosted Arch Portal */}
          <div className="flex justify-center lg:col-span-6">
            <div
              ref={portalCardRef}
              className="about-arch-portal relative flex h-[340px] w-full max-w-[300px] flex-col items-center justify-between rounded-t-[999px] rounded-b-2xl px-7 pt-16 pb-8 text-center text-carbon-ink will-change-transform md:h-[390px] md:max-w-[330px]"
            >
              <span className="font-mono text-[10px] font-medium text-blazer">
                Arch 01 <span aria-hidden="true">/</span> Craft
              </span>

              <div>
                <h2
                  className="text-3xl font-medium leading-tight text-carbon-ink md:text-4xl"
                  style={{ fontFamily: 'var(--font-editorial)' }}
                >
                  Code that
                  <br />
                  earns real
                  <br />
                  <span className="text-blazer">results</span>
                </h2>
                <p className="mx-auto mt-3 max-w-[24ch] text-xs leading-relaxed text-carbon-secondary">
                  Calm, usable products crafted from backend schemas to front-end pixels.
                </p>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <span
                  className="text-base font-medium text-blazer"
                  style={{ fontFamily: 'var(--font-editorial)' }}
                >
                  {profile.displayName}
                </span>
                <span className="font-mono text-[10px] text-carbon-muted">
                  Scroll to inspect profile
                </span>
              </div>
            </div>
          </div>

          {/* Right Verified Credentials */}
          <div className="hidden space-y-12 text-left lg:col-span-3 lg:block">
            <RevealBlock offsetY={14} delay={80}>
              <div
                className="text-3xl font-semibold text-carbon-ink"
                style={{ fontFamily: 'var(--font-editorial)' }}
              >
                UptoSkills
              </div>
              <p className="mt-1.5 font-mono text-[11px] text-carbon-ink/85">
                Web Developer Intern experience
              </p>
            </RevealBlock>

            <RevealBlock offsetY={14} delay={150}>
              <div
                className="text-3xl font-semibold tabular-nums text-carbon-ink"
                style={{ fontFamily: 'var(--font-editorial)' }}
              >
                2023 to 2027
              </div>
              <p className="mt-1.5 font-mono text-[11px] text-carbon-ink/85">
                Dr. M.G.R. University, Chennai
              </p>
            </RevealBlock>
          </div>
        </div>

        {/* Mobile / Tablet Compact Row for Facts */}
        <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-ink/10 bg-paper-sheet/80 p-4 text-center backdrop-blur-md lg:hidden">
          <div>
            <div className="text-2xl font-semibold text-ink" style={{ fontFamily: 'var(--font-editorial)' }}>
              {cgpaValue}/10
            </div>
            <p className="font-mono text-[10px] text-muted">B.Tech CSE CGPA</p>
          </div>
          <div>
            <div className="text-2xl font-semibold text-ink" style={{ fontFamily: 'var(--font-editorial)' }}>
              UptoSkills
            </div>
            <p className="font-mono text-[10px] text-muted">Web Dev Intern</p>
          </div>
        </div>
      </div>

      {/* Main Split Editorial Bio over Clean Ice Paper */}
      <div id="about-bio" className="container-shell relative z-20 mt-20 md:mt-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="relative lg:col-span-6">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <RevealBlock offsetY={16} delay={40}>
                  <h2
                    className="text-ink"
                    style={{
                      fontFamily: 'var(--font-editorial)',
                      fontSize: 'var(--text-section)',
                      lineHeight: 1.05,
                      letterSpacing: '-0.025em',
                      fontWeight: 600,
                    }}
                  >
                    About Me
                  </h2>
                </RevealBlock>
                <p className="mt-2 font-mono text-xs text-accent">
                  B.Tech Computer Science (2023 to 2027)
                </p>
              </div>

              {/* Live interactive 3D chrome & cyan reflective centerpiece */}
              <AboutReflect3D />
            </div>

            <div className="relative mt-4">
              <WordReveal
                wordStagger={28}
                className="text-xl font-medium leading-snug md:text-2xl"
                parts={[
                  {
                    text: 'I build fast, useful web software — from clear React interfaces to',
                  },
                  {
                    text: 'dependable Node.js APIs and practical Python AI apps.',
                    muted: true,
                  },
                ]}
              />
            </div>

            <RevealBlock offsetY={14} delay={150}>
              <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-ink-secondary">
                I study at Dr. M.G.R. Educational and Research Institute in Chennai and
                worked as a Web Developer Intern at UptoSkills, where I built reusable React
                components and integrated backend APIs for real product releases.
              </p>
            </RevealBlock>

            <RevealBlock
              delay={220}
              offsetY={14}
              className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-paper-sheet text-ink no-underline transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-paper-sheet"
                  >
                    <Github className="h-4 w-4" strokeWidth={1.6} />
                  </a>
                )}

                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn profile"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-paper-sheet text-ink no-underline transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-paper-sheet"
                  >
                    <Linkedin className="h-4 w-4" strokeWidth={1.6} />
                  </a>
                )}

                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Email Manoj"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-paper-sheet text-ink no-underline transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-paper-sheet"
                >
                  <Mail className="h-4 w-4" strokeWidth={1.6} />
                </a>

                <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                  <MapPin className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                  {profile.location}
                </span>
              </div>

              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="inline-flex min-h-[44px] items-center gap-3 whitespace-nowrap rounded-full bg-accent pl-5 pr-2 text-sm font-semibold text-accent-ink transition-colors duration-200 hover:bg-accent-hover"
              >
                <span>See My Projects</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-paper-sheet text-accent">
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </span>
              </button>
            </RevealBlock>
          </div>

          <div className="lg:col-span-6">
            <ReflectiveCard3D
              variant="light"
              tiltMax={5.5}
              delay={120}
              kinetic
              className="card-3d-rim-light rounded-[1.75rem] border border-ink/12 bg-paper-sheet p-6 md:p-7"
            >
              <HairlineStackFigure />
            </ReflectiveCard3D>
          </div>
        </div>
      </div>
    </section>
  );
}
