import { useEffect, useRef, useState } from 'react';
import { Award } from 'lucide-react';
import { CERTIFICATIONS, TIMELINE_ITEMS } from '../data/portfolioData';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { usePortfolio } from '../store/PortfolioContext';
import { LineReveal, RevealBlock } from './MotionPrimitives';
import { ReflectiveCard3D } from './ReflectiveCard3D';
import { SectionMarker } from './SectionMarker';

export function TimelineSection() {
  const { projects } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const metricsRef = useRef<HTMLUListElement>(null);
  const railContainerRef = useRef<HTMLDivElement>(null);
  const railProgressRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const [countProgress, setCountProgress] = useState(reducedMotion ? 1 : 0);

  // Unified scroll-driven KPI count-up + luminous vertical progress rail + ambient sapphire light drift (mobile & desktop)
  useEffect(() => {
    const railProgressEl = railProgressRef.current;
    if (reducedMotion) {
      setCountProgress(1);
      if (railProgressEl) railProgressEl.style.transform = 'scaleY(1)';
      return;
    }

    let rafId = 0;
    let lastCountSample = 0;

    const update = () => {
      rafId = 0;
      const now = performance.now();
      const vh = window.innerHeight || 900;

      const el = metricsRef.current;
      if (el && now - lastCountSample >= 24) {
        lastCountSample = now;
        const rect = el.getBoundingClientRect();
        const start = vh;
        const end = vh * 0.55 - rect.height * 0.5;
        const raw = (start - rect.top) / Math.max(1, start - end);
        const clamped = Math.min(1, Math.max(0, raw));
        setCountProgress((prev) => (Math.abs(prev - clamped) < 0.005 ? prev : clamped));
      }

      const railContainer = railContainerRef.current;
      if (railContainer && railProgressEl) {
        const rRect = railContainer.getBoundingClientRect();
        const startY = vh * 0.78;
        const railRaw = (startY - rRect.top) / Math.max(1, rRect.height * 0.9);
        const railClamped = Math.min(1, Math.max(0.08, railRaw));
        railProgressEl.style.transform = `scaleY(${railClamped.toFixed(4)})`;
      }

      const sec = sectionRef.current;
      if (sec) {
        const sRect = sec.getBoundingClientRect();
        if (sRect.bottom > 0 && sRect.top < vh) {
          const sectionRatio = Math.min(
            1,
            Math.max(0, (vh - sRect.top) / Math.max(1, vh + sRect.height * 0.5)),
          );
          sec.style.setProperty('--jy', `${(16 + sectionRatio * 48).toFixed(1)}%`);
        }
      }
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

  const handlePointerGlow = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xPct = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
    const yPct = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
    sectionRef.current.style.setProperty('--jx', `${xPct}%`);
    sectionRef.current.style.setProperty('--jy', `${yPct}%`);
  };

  const benchmarks = [
    {
      code: '01',
      value: projects.length,
      suffix: '',
      label: 'Featured apps built',
    },
    {
      code: '02',
      value: 10,
      suffix: '+',
      label: 'Reusable React components shipped',
    },
    {
      code: '03',
      value: 30,
      suffix: '%',
      label: 'Less duplicated UI code',
    },
    {
      code: '04',
      value: 85,
      suffix: '%',
      label: 'Food recognition test accuracy',
    },
  ];

  return (
    <section
      id="timeline"
      ref={sectionRef}
      onPointerMove={handlePointerGlow}
      className="journey-blazer-stage relative overflow-x-clip rounded-t-[2.25rem] border-t border-white/10 py-20 text-slate-ink md:py-28"
    >
      <div className="container-shell relative z-10">
        <SectionMarker index="04" label="Journey & recognition" tone="slate" />

        <ul
          ref={metricsRef}
          aria-label="Verified engineering outcomes"
          className="mt-4 grid grid-cols-2 gap-x-6 gap-y-8 border-b border-white/10 pb-12 sm:gap-x-8 lg:grid-cols-4"
        >
          {benchmarks.map((item, idx) => (
            <li key={item.label} className="relative">
              <RevealBlock delay={idx * 70} offsetY={16}>
                <span className="mb-1.5 block font-mono text-[10px] text-blazer">
                  {item.code}
                </span>
                <div
                  className="text-4xl font-semibold tabular-nums tracking-tight text-slate-ink sm:text-5xl"
                  style={{ fontFamily: 'var(--font-editorial)' }}
                >
                  {Math.round(item.value * countProgress)}
                  <span className="text-blazer">{item.suffix}</span>
                </div>
                <p className="mt-2 max-w-[24ch] text-xs leading-relaxed text-slate-secondary sm:text-sm">
                  {item.label}
                </p>
              </RevealBlock>
            </li>
          ))}
        </ul>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <h2
              className="text-slate-ink"
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(2.1rem, 3.2vw, 3.15rem)',
                lineHeight: 1.03,
                letterSpacing: '-0.025em',
                fontWeight: 500,
              }}
            >
              <LineReveal lines={['Experience &', 'Education']} />
            </h2>
            <p
              className="mt-3.5 max-w-[36ch] text-slate-secondary"
              style={{ fontSize: 'var(--text-lead)' }}
            >
              Hands-on internship experience paired with my B.Tech Computer Science
              degree in Chennai.
            </p>

            <div className="journey-blazer-card mt-8 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                <span className="flex items-center gap-2 font-mono text-xs text-blazer">
                  <Award className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Certifications</span>
                </span>
                <span className="font-mono text-[10px] text-slate-muted">
                  {String(CERTIFICATIONS.length).padStart(2, '0')} verified
                </span>
              </div>
              <ul className="mt-3.5 divide-y divide-white/10">
                {CERTIFICATIONS.map((cert) => (
                  <li key={cert.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="text-sm font-medium text-slate-ink">
                      {cert.title}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-slate-muted">
                      {cert.issuer}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div ref={railContainerRef} className="relative space-y-6 pl-6 md:pl-10">
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-0 top-2 w-px bg-white/12"
              >
                <div
                  ref={railProgressRef}
                  className="h-full w-full origin-top bg-blazer will-change-transform"
                  style={{ transform: reducedMotion ? 'scaleY(1)' : 'scaleY(0.1)' }}
                />
              </div>

              {TIMELINE_ITEMS.map((item, idx) => (
                <div key={item.id} className="timeline-entry relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[30px] top-7 flex h-3 w-3 items-center justify-center rounded-full border border-blazer/80 bg-hero-sky md:-left-[46px]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-blazer" />
                  </span>

                  <ReflectiveCard3D
                    variant="carbon"
                    tiltMax={4}
                    delay={idx * 90}
                    kinetic
                    className="journey-blazer-card rounded-2xl p-5 sm:p-6 md:p-7"
                  >
                    <article>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px]">
                        <span className="text-blazer">
                          {String(idx + 1).padStart(2, '0')} <span aria-hidden="true">/</span> {item.period}
                        </span>
                        <span className="text-slate-muted">
                          {item.badge} <span aria-hidden="true">/</span> {item.location}
                        </span>
                      </div>

                      <h3
                        className="mt-2.5 text-xl font-medium tracking-tight text-slate-ink md:text-2xl"
                        style={{ fontFamily: 'var(--font-editorial)' }}
                      >
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-slate-secondary">
                        {item.organization}
                      </p>

                      <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-sm leading-relaxed text-slate-secondary">
                        {item.highlights.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-3">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blazer"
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
