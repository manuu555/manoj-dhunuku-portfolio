import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { scrollToSection, scrollToY, startScroll, stopScroll } from '../lib/smoothScroll';
import { usePortfolio } from '../store/PortfolioContext';

const SECTION_LINKS = [
  { num: '01', label: 'About', href: '/#about', id: 'about' },
  { num: '02', label: 'Projects', href: '/#projects', id: 'projects' },
  { num: '03', label: 'Skills', href: '/#skills', id: 'skills' },
  { num: '04', label: 'Timeline', href: '/#timeline', id: 'timeline' },
  { num: '05', label: 'Contact', href: '/#contact', id: 'contact' },
];

export function Navbar() {
  const { profile } = usePortfolio();
  const showLocalStudio = import.meta.env.DEV;
  const resumeHref = profile.resumePdfUrl || '/Dhunuku_Manoj_Resume.pdf';
  const [menuOpen, setMenuOpen] = useState(false);
  const [overDarkStage, setOverDarkStage] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const mobileProgressRef = useRef<HTMLDivElement>(null);
  const { pathname, hash } = useLocation();
  const isHome = pathname === '/';

  useEffect(() => {
    let rafId = 0;

    const syncScroll = () => {
      rafId = 0;
      setScrolled(window.scrollY > 36);

      if (mobileProgressRef.current) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        const scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        const visualScale = isHome ? 0.05 + 0.95 * scrollRatio : 1;
        mobileProgressRef.current.style.transform = `scaleX(${visualScale.toFixed(4)})`;
      }

      if (!isHome) {
        setOverDarkStage(false);
        setActiveId('');
        return;
      }

      const probeY = 48;
      const orderedPolarities: Array<{ id: string; dark: boolean }> = [
        { id: 'hero', dark: true },
        { id: 'about', dark: true },
        { id: 'about-bio', dark: false },
        { id: 'projects', dark: true },
        { id: 'tagline', dark: false },
        { id: 'skills', dark: true },
        { id: 'timeline', dark: false },
        { id: 'faq', dark: false },
        { id: 'contact', dark: true },
        { id: 'site-footer', dark: false },
      ];
      let currentDark = true;
      for (const entry of orderedPolarities) {
        const el = document.getElementById(entry.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          currentDark = entry.dark;
        }
      }
      setOverDarkStage(currentDark);

      const spyY = window.innerHeight * 0.36;
      let current = '';
      for (const item of SECTION_LINKS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= spyY && rect.bottom >= 80) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [isHome]);

  useEffect(() => {
    if (!menuOpen) return;
    stopScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      startScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleSectionClick = (id: string) => {
    setMenuOpen(false);
    setActiveId(id);
    if (isHome) {
      window.setTimeout(() => scrollToSection(id), 40);
    }
  };

  const dark = isHome && overDarkStage;
  const firstWordmark = (profile.displayName.split(' ')[0] || 'manoj').toLowerCase();
  const lineTargetId = hoveredId ?? (activeId || (!isHome ? '' : hash.slice(1)));
  const activeMobileItem = SECTION_LINKS.find(
    (item) => item.id === (activeId || (isHome ? hash.slice(1) : '')),
  );

  // Completely free-floating header: zero square boxes, zero hard border bars
  const headerSurface = dark
    ? scrolled
      ? 'nav-scroll-veil-dark text-carbon-ink'
      : 'bg-transparent text-carbon-ink'
    : 'nav-scroll-veil-light text-ink';

  return (
    <>
      <header
        className={`no-print fixed inset-x-0 top-0 z-[300] transition-[background,color] duration-300 ${headerSurface}`}
      >
        <div className="container-shell">
          <nav
            aria-label="Primary navigation"
            className="flex h-16 items-center justify-between gap-6 sm:h-[72px]"
          >
            {/* Left Pure Free Wordmark */}
            <Link
              to="/"
              aria-current={isHome && !hash ? 'page' : undefined}
              onClick={(e) => {
                setMenuOpen(false);
                setHoveredId(null);
                setActiveId('');
                if (isHome) {
                  e.preventDefault();
                  scrollToY(0, 0.95);
                } else {
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }
              }}
              aria-label={`${profile.displayName} home`}
              className="inline-flex shrink-0 items-baseline gap-0.5 text-lg font-medium tracking-tight no-underline"
            >
              <span>{firstWordmark}</span>
              <span className={dark ? 'text-blazer' : 'text-accent'} aria-hidden="true">
                .
              </span>
            </Link>

            {/* Center Free-Floating Names + Luminous Line Indication (Tablets md+ and Laptops) */}
            <ul
              onMouseLeave={() => setHoveredId(null)}
              className="hidden list-none items-center gap-5 p-0 md:flex lg:gap-8 xl:gap-11"
            >
              {SECTION_LINKS.map((item) => {
                const isSelected = lineTargetId === item.id;
                const isScrollActive = activeId === item.id || (!isHome && hash === `#${item.id}`);
                return (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      aria-current={isScrollActive ? 'location' : undefined}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onClick={(e) => {
                        if (isHome) {
                          e.preventDefault();
                          handleSectionClick(item.id);
                        }
                      }}
                      className={`relative inline-flex whitespace-nowrap py-1.5 text-[13px] font-medium no-underline transition-colors duration-200 ${
                        dark
                          ? isSelected || isScrollActive
                            ? 'text-carbon-ink'
                            : 'text-carbon-muted hover:text-carbon-ink'
                          : isSelected || isScrollActive
                            ? 'text-ink'
                            : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isSelected && (
                        <motion.span
                          layoutId="nav-line-indicator"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full ${
                            dark ? 'bg-blazer' : 'bg-accent'
                          }`}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Mobile Center Active Section Label + Matching Blue Underline */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open section navigation"
              className={`relative inline-flex items-baseline gap-1.5 py-1 text-xs font-medium tracking-tight transition-colors duration-200 md:hidden ${
                dark ? 'text-carbon-ink' : 'text-ink'
              }`}
            >
              {activeMobileItem ? (
                <>
                  <span className={`font-mono text-[10px] ${dark ? 'text-blazer' : 'text-accent'}`}>
                    {activeMobileItem.num}
                  </span>
                  <span>{activeMobileItem.label}</span>
                </>
              ) : (
                <span>{isHome ? 'Overview' : 'Portfolio'}</span>
              )}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full transition-colors duration-200 ${
                  dark ? 'bg-blazer' : 'bg-accent'
                }`}
              />
            </button>

            {/* Right Free Inline Links (Owner Studio visible ONLY when running repo locally in dev) */}
            <div className="flex items-center gap-6">
              {showLocalStudio && (
                <Link
                  to="/projects/manage"
                  aria-current={pathname === '/projects/manage' ? 'page' : undefined}
                  className={`group relative hidden whitespace-nowrap py-1.5 text-[13px] font-medium no-underline transition-colors duration-200 sm:inline-flex ${
                    dark
                      ? 'text-carbon-muted hover:text-carbon-ink'
                      : pathname === '/projects/manage'
                        ? 'text-ink'
                        : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  <span>Studio</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full transition-transform duration-200 ${
                      dark ? 'bg-blazer' : 'bg-accent'
                    } ${pathname === '/projects/manage' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                  />
                </Link>
              )}

              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`group relative hidden whitespace-nowrap py-1.5 text-[13px] font-medium no-underline transition-colors duration-200 md:inline-flex ${
                  dark
                    ? 'text-carbon-ink hover:text-blazer'
                    : 'text-ink hover:text-accent'
                }`}
              >
                <span>Resume</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left scale-x-0 rounded-full transition-transform duration-200 group-hover:scale-x-100 ${
                    dark ? 'bg-blazer' : 'bg-accent'
                  }`}
                />
              </a>

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-expanded={menuOpen}
                aria-controls="fullscreen-nav-menu"
                aria-label="Open menu"
                className={`inline-flex h-10 w-10 flex-col items-center justify-center gap-1.5 transition-colors duration-200 md:hidden ${
                  dark
                    ? 'text-carbon-ink hover:text-blazer'
                    : 'text-ink hover:text-accent'
                }`}
              >
                <span className="h-[1.5px] w-5 bg-current" />
                <span className="h-[1.5px] w-5 bg-current" />
              </button>
            </div>
          </nav>
        </div>

        {/* Mobile & Tablet Scrolling Blue Indicator Line pinned cleanly along navbar bottom */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden lg:hidden ${
            dark ? 'bg-white/10' : 'bg-ink/8'
          }`}
        >
          <div
            ref={mobileProgressRef}
            className={`h-full w-full origin-left will-change-transform transition-colors duration-200 ${
              dark ? 'bg-blazer' : 'bg-accent'
            }`}
            style={{ transform: isHome ? 'scaleX(0.05)' : 'scaleX(1)' }}
          />
        </div>
      </header>

      {/* Open Exhibition Editorial Drawer for Mobile & Tablet */}
      {menuOpen && (
        <div
          id="fullscreen-nav-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[550] flex flex-col justify-between bg-cream-paper text-ink"
        >
          <div className="container-shell flex items-center justify-between py-5">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-0.5 text-lg font-medium tracking-tight text-ink no-underline"
            >
              <span>{firstWordmark}</span>
              <span className="text-accent">.</span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center text-ink transition-colors duration-200 hover:text-accent"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>

          <div className="container-shell my-auto">
            <ul className="space-y-2">
              {SECTION_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    onClick={(e) => {
                      if (isHome) {
                        e.preventDefault();
                        handleSectionClick(item.id);
                      } else {
                        setMenuOpen(false);
                      }
                    }}
                    className="group flex items-baseline gap-4 py-2 text-3xl font-medium text-ink-secondary no-underline transition-colors duration-200 hover:text-accent sm:text-5xl"
                  >
                    <span className="font-mono text-sm font-normal text-accent">
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
              <li className="pt-5">
                <div className="flex flex-wrap gap-6 text-sm font-medium">
                  {showLocalStudio && (
                    <Link
                      to="/projects/manage"
                      onClick={() => setMenuOpen(false)}
                      className="text-ink no-underline underline-offset-4 hover:underline"
                    >
                      Owner Studio
                    </Link>
                  )}
                  <a
                    href={resumeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="text-accent no-underline underline-offset-4 hover:underline"
                  >
                    View Resume
                  </a>
                </div>
              </li>
            </ul>
          </div>

          <div className="container-shell flex flex-col justify-between gap-3 border-t border-ink/10 py-5 font-mono text-xs text-muted sm:flex-row sm:items-center">
            <span>{profile.location}</span>
            <Link
              to="/#contact"
              onClick={(e) => {
                if (isHome) {
                  e.preventDefault();
                  handleSectionClick('contact');
                } else {
                  setMenuOpen(false);
                }
              }}
              className="text-ink no-underline hover:text-accent"
            >
              Start a conversation
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
