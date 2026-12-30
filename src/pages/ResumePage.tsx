import { Link } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink } from 'lucide-react';
import { RevealBlock } from '../components/MotionPrimitives';
import { usePortfolio } from '../store/PortfolioContext';

export function ResumePage() {
  const { profile } = usePortfolio();
  const resumeHref = profile.resumePdfUrl || '/Dhunuku_Manoj_Resume.pdf';

  return (
    <main id="main-content" className="relative pb-14 pt-24 text-ink md:pb-20 md:pt-28">
      <h1 className="sr-only">Manoj Dhunuku Developer Resume</h1>
      <div className="container-shell max-w-5xl">
        <RevealBlock offsetY={16}>
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-accent no-underline hover:underline"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              <span>Back to Portfolio</span>
            </Link>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full border border-ink/15 bg-paper-sheet px-4 py-2 text-sm font-medium text-ink no-underline hover:border-ink"
              >
                <ExternalLink className="h-4 w-4 text-accent" strokeWidth={1.6} />
                <span>Open Full PDF</span>
              </a>
              <a
                href={resumeHref}
                download="Dhunuku_Manoj_Resume.pdf"
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-ink no-underline hover:bg-accent-hover"
              >
                <Download className="h-4 w-4" strokeWidth={1.6} />
                <span>Download Resume PDF</span>
              </a>
            </div>
          </div>
        </RevealBlock>

        <RevealBlock delay={90} offsetY={24}>
          <div
            className="overflow-hidden rounded-[1.5rem] border border-ink/12 bg-paper-sheet"
            style={{ boxShadow: 'var(--shadow-sheet)' }}
          >
            <object
              data={`${resumeHref}#view=FitH`}
              type="application/pdf"
              aria-label="Dhunuku Manoj Official Resume PDF"
              className="h-[78vh] min-h-[680px] w-full"
            >
              <iframe
                title="Dhunuku Manoj Official Resume PDF"
                src={resumeHref}
                className="h-[78vh] min-h-[680px] w-full border-0"
              />
            </object>
          </div>
        </RevealBlock>
      </div>
    </main>
  );
}
