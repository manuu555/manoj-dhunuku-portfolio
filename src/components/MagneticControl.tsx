import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

interface MagneticBaseProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

type MagneticButtonProps = MagneticBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    as?: 'button';
  };

type MagneticAnchorProps = MagneticBaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    as: 'a';
  };

type MagneticSpanProps = MagneticBaseProps &
  HTMLAttributes<HTMLSpanElement> & {
    as: 'span';
  };

export function MagneticControl(
  props: MagneticButtonProps | MagneticAnchorProps | MagneticSpanProps,
) {
  const { children, className = '', strength = 0.24 } = props;
  const reducedMotion = useReducedMotionPreference();
  const ref = useRef<HTMLElement | null>(null);
  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (reducedMotion || !el) return;

    const ctx = gsap.context(() => {
      quickXRef.current = gsap.quickTo(el, 'x', {
        duration: 0.38,
        ease: 'power3.out',
      });
      quickYRef.current = gsap.quickTo(el, 'y', {
        duration: 0.38,
        ease: 'power3.out',
      });
    }, ref);

    return () => {
      quickXRef.current = null;
      quickYRef.current = null;
      ctx.revert();
    };
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const clampedX = Math.max(-8, Math.min(8, dx * strength));
    const clampedY = Math.max(-6, Math.min(6, dy * strength));
    quickXRef.current?.(clampedX);
    quickYRef.current?.(clampedY);
  };

  const handlePointerLeave = () => {
    quickXRef.current?.(0);
    quickYRef.current?.(0);
  };

  if (props.as === 'a') {
    const { as: _as, strength: _s, className: _c, children: _ch, ...anchorProps } = props;
    return (
      <a
        ref={(el) => {
          ref.current = el;
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={className}
        {...anchorProps}
      >
        {children}
      </a>
    );
  }

  if (props.as === 'span') {
    const { as: _as, strength: _s, className: _c, children: _ch, ...spanProps } = props;
    return (
      <span
        ref={(el) => {
          ref.current = el;
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={className}
        {...spanProps}
      >
        {children}
      </span>
    );
  }

  const { as: _as, strength: _s, className: _c, children: _ch, type = 'button', ...buttonProps } =
    props as MagneticButtonProps;
  return (
    <button
      ref={(el) => {
        ref.current = el;
      }}
      type={type}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
