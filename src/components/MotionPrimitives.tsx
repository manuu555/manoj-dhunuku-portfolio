import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

interface LineRevealProps {
  lines: string[];
  delay?: number;
  lineStagger?: number;
  className?: string;
}

export function LineReveal({
  lines,
  delay = 0,
  lineStagger = 110,
  className = '',
}: LineRevealProps) {
  const reducedMotion = useReducedMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <div ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={line} className="block overflow-hidden">
          <span
            className="block"
            style={{
              transform: shown ? 'translateY(0%)' : 'translateY(105%)',
              opacity: shown ? 1 : 0,
              transition: reducedMotion
                ? 'none'
                : `transform 900ms cubic-bezier(0.215, 0.61, 0.355, 1) ${delay + i * lineStagger}ms, opacity 900ms cubic-bezier(0.215, 0.61, 0.355, 1) ${delay + i * lineStagger}ms`,
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </div>
  );
}

interface WordPart {
  text: string;
  muted?: boolean;
}

interface WordRevealProps {
  parts: WordPart[];
  delay?: number;
  wordStagger?: number;
  className?: string;
}

export function WordReveal({
  parts,
  delay = 0,
  wordStagger = 32,
  className = '',
}: WordRevealProps) {
  const reducedMotion = useReducedMotionPreference();
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  const plainSentence = parts.map((p) => p.text).join(' ');
  const tokens = parts.flatMap((part) =>
    part.text.split(/\s+/).filter(Boolean).map((word) => ({
      word,
      muted: Boolean(part.muted),
    })),
  );

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      <span className="sr-only">{plainSentence}</span>
      <span aria-hidden="true" className="flex flex-wrap gap-x-[0.28em]">
        {tokens.map((tok, i) => (
          <span
            key={`${tok.word}-${i}`}
            className={tok.muted ? 'inline-block text-muted' : 'inline-block text-ink'}
            style={{
              transform: shown ? 'translateY(0)' : 'translateY(22px)',
              opacity: shown ? 1 : 0,
              transition: reducedMotion
                ? 'none'
                : `transform 700ms cubic-bezier(0.165, 0.84, 0.44, 1) ${delay + i * wordStagger}ms, opacity 700ms cubic-bezier(0.165, 0.84, 0.44, 1) ${delay + i * wordStagger}ms`,
            }}
          >
            {tok.word}
          </span>
        ))}
      </span>
    </span>
  );
}

interface RevealBlockProps {
  children: ReactNode;
  delay?: number;
  offsetY?: number;
  scaleFrom?: number;
  className?: string;
}

export function RevealBlock({
  children,
  delay = 0,
  offsetY = 28,
  scaleFrom = 1,
  className = '',
}: RevealBlockProps) {
  const reducedMotion = useReducedMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown
          ? 'translateY(0px) scale(1)'
          : `translateY(${offsetY}px) scale(${scaleFrom})`,
        transition: reducedMotion
          ? 'none'
          : `transform 780ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, opacity 720ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
