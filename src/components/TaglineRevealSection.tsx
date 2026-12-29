import { useEffect, useRef, useState } from 'react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { isVeilRevealed, subscribeVeilReveal } from '../lib/veilCoordinator';

const STATEMENT_LINES = [
  'Good software feels effortless on screen because the architecture',
  'underneath is clean, fast, and dependable.',
];

const ALL_WORDS = STATEMENT_LINES.flatMap((line, lineIndex) =>
  line.split(' ').map((word, wordIndex, arr) => ({
    word,
    lineIndex,
    isLineEnd: wordIndex === arr.length - 1,
  })),
);

export function TaglineRevealSection() {
  const reducedMotion = useReducedMotionPreference();
  const containerRef = useRef<HTMLElement>(null);
  const [veilReady, setVeilReady] = useState(() => reducedMotion || isVeilRevealed());
  const [activeCount, setActiveCount] = useState(
    reducedMotion ? ALL_WORDS.length : 0,
  );

  useEffect(() => {
    if (reducedMotion || isVeilRevealed()) {
      setVeilReady(true);
      return;
    }
    return subscribeVeilReveal(() => setVeilReady(true));
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      setActiveCount(ALL_WORDS.length);
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const start = vh * 0.84;
      const end = vh * 0.28;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const clamped = Math.min(1, Math.max(0, raw));
      const nextCount = Math.round(clamped * ALL_WORDS.length);
      setActiveCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [reducedMotion]);

  return (
    <section
      id="tagline"
      ref={containerRef}
      aria-label="Engineering statement"
      className="relative border-y border-cream-rule bg-cream-paper py-24 text-ink md:py-32"
    >
      <div className="container-shell">
        <p
          className="max-w-[920px]"
          style={{
            fontFamily: 'var(--font-editorial)',
            fontSize: 'var(--text-display-s)',
            lineHeight: 1.16,
            letterSpacing: '-0.025em',
            fontWeight: 500,
          }}
        >
          {ALL_WORDS.map((entry, index) => {
            const revealed = reducedMotion || (veilReady && index < activeCount);
            const isAccentPhrase = index >= ALL_WORDS.length - 3;
            return (
              <span
                key={`${entry.lineIndex}-${index}`}
                style={{
                  opacity: revealed ? 1 : 0.24,
                  transition: reducedMotion
                    ? 'none'
                    : 'opacity 500ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={isAccentPhrase ? 'text-accent' : 'text-ink'}
              >
                {entry.word}
                {entry.isLineEnd ? ' ' : ' '}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
