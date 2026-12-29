import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award } from 'lucide-react';
import { CERTIFICATIONS, TIMELINE_ITEMS } from '../data/portfolioData';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { usePortfolio } from '../store/PortfolioContext';
import { LineReveal, RevealBlock } from './MotionPrimitives';
import { ReflectiveCard3D } from './ReflectiveCard3D';
import { SectionMarker } from './SectionMarker';

gsap.registerPlugin(ScrollTrigger);

export function TimelineSection() {
  const { projects } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const metricsRef = useRef<HTMLUListElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const [countProgress, setCountProgress] = useState(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.timeline-entry', {
        y: 18,
        opacity: 0,
        duration: 0.5,
        stagger: 0.14,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      setCountProgress(1);
      return;
    }

    let rafId = 0;
    let lastSample = 0;

    const update = () => {
      rafId = 0;
      const now = performance.now();
      if (now - lastSample < 28) return;
      lastSample = now;

      const el = metricsRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const start = vh;
      const end = vh * 0.55 - rect.height * 0.5;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const clamped = Math.min(1, Math.max(0, raw));
      setCountProgress((prev) => (Math.abs(prev - clamped) < 0.005 ? prev : clamped));
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [reducedMotion]);

  const benchmarks = [
    {
      value: projects.length,
      suffix: '',
      label: 'Featured apps built',
    },
    {
      value: 10,
      suffix: '+',
      label: 'Reusable React components shipped',
    },
    {
      value: 30,
      suffix: '%',
      label: 'Less duplicated UI code',
    },
    {
      value: 85,
      suffix: '%',
      label: 'Food recognition test accuracy',
    },
  ];

  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="journey-blazer-stage relative rounded-t-[2rem] py-24 text-carbon-ink md:py-32"
    >
      <div className="container-shell">
        <SectionMarker index="04" label="Journey & recognition" tone="dark" />
        <ul
          ref={metricsRef}
          aria-label="Verified engineering outcomes"
          className="grid grid-cols-2 gap-x-8 gap-y-8 border-b border-white/15 pb-14 lg:grid-cols-4"
        >
          {benchmarks.map((item, idx) => (
            <li key={item.label}>
              <RevealBlock delay={idx * 70} offsetY={16}>
                <div
                  className="text-4xl font-semibold tabular-nums tracking-tight text-carbon-ink sm:text-5xl"
                  style={{ fontFamily: 'var(--font-editorial)' }}
                >
                  {Math.round(item.value * countProgress)}
                  <span style={{ color: 'var(--blazer-light)' }}>{item.suffix}</span>
                </div>
                <p className="mt-2 max-w-[24ch] text-sm text-carbon-ink/80">
                  {item.label}
                </p>
              </RevealBlock>
            </li>
          ))}
        </ul>

        <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <h2
              className="text-carbon-ink"
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'var(--text-section)',
                lineHeight: 1.05,
                letterSpacing: '-0.025em',
                fontWeight: 600,
              }}
            >
              <LineReveal lines={['Experience &', 'Education']} />
            </h2>
            <p
              className="mt-4 text-carbon-ink/85"
              style={{ fontSize: 'var(--text-lead)' }}
            >
              Hands-on internship experience paired with my B.Tech Computer Science
              degree in Chennai.
            </p>

            <div className="mt-10 border-t border-white/15 pt-6">
              <div className="flex items-center gap-2 text-sm font-medium text-carbon-ink">
                <Award
                  className="h-4 w-4"
                  style={{ color: 'var(--blazer-light)' }}
                  strokeWidth={1.5}
                />
                <span>Certifications</span>
              </div>
              <ul className="mt-4 divide-y divide-white/12">
                {CERTIFICATIONS.map((cert) => (
                  <li key={cert.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="text-sm font-medium text-carbon-ink">
                      {cert.title}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-carbon-ink/75">
                      {cert.issuer}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="relative space-y-6 border-l border-white/20 pl-6 md:pl-10">
              {TIMELINE_ITEMS.map((item, idx) => (
                <div key={item.id} className="timeline-entry relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[30px] top-6 h-3 w-3 border border-white/80 bg-paper-sheet md:-left-[46px]"
                  />

                  <ReflectiveCard3D
                    variant="carbon"
                    tiltMax={4}
                    delay={idx * 100}
                    kinetic
                    className="journey-blazer-card rounded-2xl p-6 md:p-7"
                  >
                    <article>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
                        <span style={{ color: 'var(--blazer-light)' }}>{item.period}</span>
                        <span className="text-carbon-ink/75">
                          {item.badge} <span aria-hidden="true">/</span> {item.location}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-xl font-semibold text-carbon-ink md:text-2xl">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-carbon-secondary">
                        {item.organization}
                      </p>

                      <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-carbon-secondary">
                        {item.highlights.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-3">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-paper-sheet"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  </ReflectiveCard3D>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
