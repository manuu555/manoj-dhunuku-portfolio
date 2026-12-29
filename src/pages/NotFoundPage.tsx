import { Link } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import { RevealBlock } from '../components/MotionPrimitives';
import { usePortfolio } from '../store/PortfolioContext';

export function NotFoundPage() {
  const { profile } = usePortfolio();
  const resumeHref = profile.resumePdfUrl || '/Dhunuku_Manoj_Resume.pdf';

  return (
    <main id="main-content" className="relative flex min-h-[75dvh] items-center pb-20 pt-28 text-ink">
      <div className="container-shell">
        <RevealBlock offsetY={20}>
          <div className="max-w-xl rounded-[1.5rem] border border-ink/12 bg-paper-sheet p-8 md:p-10">
          <p className="font-mono text-xs text-accent">404 / Route not found</p>
          <h1
            className="mt-3 text-ink"
            style={{
              fontSize: 'var(--text-display-s)',
              lineHeight: 1.06,
              letterSpacing: '-0.025em',
              fontWeight: 500,
            }}
          >
            This page could not be found
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-secondary md:text-base">
            The route you entered does not exist in this portfolio. Head back to the
            main showcase or open the official resume PDF.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink no-underline transition-colors duration-200 hover:bg-accent-hover"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              <span>Return to Portfolio</span>
            </Link>
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-ink/15 bg-paper px-4 py-2.5 text-sm font-medium text-ink no-underline transition-colors duration-200 hover:border-ink"
            >
              <FileText className="h-4 w-4 text-accent" strokeWidth={1.6} />
              <span>View Resume</span>
            </a>
          </div>
          </div>
        </RevealBlock>
      </div>
    </main>
  );
}
