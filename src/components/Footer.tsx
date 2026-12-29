import { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { scrollToSection, scrollToY } from '../lib/smoothScroll';
import { usePortfolio } from '../store/PortfolioContext';
import { LineReveal } from './MotionPrimitives';

function formatIndiaClock(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

export function Footer() {
  const { profile } = usePortfolio();
  const showLocalStudio = import.meta.env.DEV;
  const resumeHref = profile.resumePdfUrl || '/Dhunuku_Manoj_Resume.pdf';
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [clockLabel, setClockLabel] = useState(() => formatIndiaClock(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockLabel(formatIndiaClock(new Date()));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const handleJump = (id: string) => {
    if (isHome) scrollToSection(id);
  };

  return (
    <footer
      id="site-footer"
      className="no-print relative overflow-hidden rounded-t-[2rem] border-t border-cream-rule bg-cream-paper pt-20 text-ink md:pt-24"
    >
      <div className="container-shell relative z-10 pb-12">
        {/* Top CTA row */}
        <div className="flex flex-col justify-between gap-8 border-b border-ink/12 pb-14 lg:flex-row lg:items-end">
          <h2
            className="max-w-[16ch] text-ink"
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'var(--text-section)',
              lineHeight: 1.05,
              letterSpacing: '-0.025em',
              fontWeight: 500,
            }}
          >
            <LineReveal
              lineStagger={100}
              lines={['Have a role or project?', "Let's build together."]}
            />
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/#contact"
              onClick={(e) => {
                if (isHome) {
                  e.preventDefault();
                  handleJump('contact');
                }
              }}
              className="inline-flex min-h-[48px] items-center gap-3 whitespace-nowrap rounded-full bg-ink pl-6 pr-2 text-sm font-medium text-paper-sheet no-underline transition-colors duration-200 hover:bg-accent"
            >
              <span>Start a Conversation</span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-paper-sheet text-ink">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
              </span>
            </Link>
          </div>
        </div>

        {/* Navigation columns */}
        <div className="grid grid-cols-1 gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5 text-base font-medium text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-ink/15 bg-cream-surface font-mono text-xs text-accent">
                DM
              </span>
              <span>{profile.displayName}</span>
            </div>
            <p className="mt-3 max-w-[28ch] text-sm leading-relaxed text-ink-secondary">
              Full Stack Developer building React interfaces, REST APIs, and applied AI tools
              in {profile.location}.
            </p>
          </div>

          <div>
            <p className="font-mono text-xs text-muted">Sections</p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              {[
                { label: 'About', href: '/#about', id: 'about' },
                { label: 'Selected Work', href: '/#projects', id: 'projects' },
                { label: 'Capabilities', href: '/#skills', id: 'skills' },
                { label: 'Experience & Education', href: '/#timeline', id: 'timeline' },
              ].map((link) => (
                <li key={link.id}>
                  <Link
                    to={link.href}
                    onClick={(e) => {
                      if (isHome) {
                        e.preventDefault();
                        handleJump(link.id);
                      }
                    }}
                    className="inline-flex no-underline transition-colors duration-200 hover:text-accent"
                  >
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs text-muted">Workspace</p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex no-underline transition-colors duration-200 hover:text-accent"
                >
                  <span>View Resume PDF</span>
                </a>
              </li>
              <li>
                <a
                  href={profile.resumePdfUrl || '/Dhunuku_Manoj_Resume.pdf'}
                  download="Dhunuku_Manoj_Resume.pdf"
                  className="inline-flex no-underline transition-colors duration-200 hover:text-accent"
                >
                  <span>Download Resume PDF</span>
                </a>
              </li>
              <li>
                <Link
                  to="/#faq"
                  onClick={(e) => {
                    if (isHome) {
                      e.preventDefault();
                      handleJump('faq');
                    }
                  }}
                  className="inline-flex no-underline transition-colors duration-200 hover:text-accent"
                >
                  <span>Recruiter Notes</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs text-muted">Direct channels</p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex no-underline transition-colors duration-200 hover:text-accent"
                >
                  <span>{profile.email}</span>
                </a>
              </li>
              {profile.phone.trim() && (
                <li>
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                    className="inline-flex no-underline transition-colors duration-200 hover:text-accent"
                  >
                    <span>{profile.phone}</span>
                  </a>
                </li>
              )}
              {profile.githubUrl && (
                <li>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex no-underline transition-colors duration-200 hover:text-accent"
                  >
                    <span>GitHub</span>
                  </a>
                </li>
              )}
              {profile.linkedinUrl && (
                <li>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex no-underline transition-colors duration-200 hover:text-accent"
                  >
                    <span>LinkedIn</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-ink/12 pt-6 font-mono text-xs text-muted sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              &copy; {new Date().getFullYear()} {profile.displayName} <span aria-hidden="true">/</span> {profile.title}
            </span>
            <span className="tabular-nums text-accent">IST {clockLabel}</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {showLocalStudio && (
              <Link
                to="/projects/manage"
                className="no-underline transition-colors duration-200 hover:text-accent"
              >
                Edit Portfolio &amp; Location
              </Link>
            )}
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline transition-colors duration-200 hover:text-accent"
            >
              Resume
            </a>
            <button
              type="button"
              onClick={() => scrollToY(0, 1.05)}
              className="inline-flex items-center gap-1 whitespace-nowrap text-ink-secondary transition-colors duration-200 hover:text-accent"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
