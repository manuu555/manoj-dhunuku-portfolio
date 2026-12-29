import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { LineReveal, RevealBlock } from './MotionPrimitives';
import { SectionMarker } from './SectionMarker';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'roles',
    question: 'What roles and locations are you looking for?',
    answer:
      'I am open to Full Stack Developer, Frontend Developer (React and TypeScript), and entry-level Software Engineer internships or full-time roles in Chennai or remotely across India.',
  },
  {
    id: 'internship',
    question: 'What did you work on during your internship at UptoSkills?',
    answer:
      'Between December 2025 and March 2026, I built over 10 reusable React components for an AI Resume Builder (cutting duplicate UI code by 30 percent), refined mobile-to-desktop layouts, and integrated REST APIs in Agile sprints.',
  },
  {
    id: 'graduation',
    question: 'What is your college degree and academic record?',
    answer:
      'I am completing my B.Tech in Computer Science and Engineering at Dr. M.G.R. Educational and Research Institute (2023 to 2027) with an 8.2 CGPA, alongside coursework in DSA, OOP, DBMS, and software design.',
  },
  {
    id: 'ai-work',
    question: 'How do your AI Resume Builder and Food Vision projects work?',
    answer:
      'AI Resume Builder includes 16 templates, a multi-step editor, ATS analysis, JWT authentication, and Razorpay checkout alongside Groq LLM suggestions deployed on AWS EC2 and S3. Food Recognition combines a fine-tuned Vision Transformer (85 percent accuracy) with CLIP zero-shot dish matching.',
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      className="recruiter-notes-stage relative overflow-x-clip pb-24 pt-14 text-paper-sheet md:pb-32 md:pt-20"
    >
      <div className="container-shell relative z-10">
        <SectionMarker index="05" label="Recruiter notes" tone="paper" />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <h2
              className="text-paper-sheet"
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(2.1rem, 3.2vw, 3.15rem)',
                lineHeight: 1.03,
                letterSpacing: '-0.025em',
                fontWeight: 500,
              }}
            >
              <LineReveal lines={['Recruiter notes']} />
            </h2>
            <p className="mt-3.5 text-paper-sheet/90" style={{ fontSize: 'var(--text-lead)' }}>
              Direct answers on role availability, internship output, and applied architecture.
            </p>

            <div className="recruiter-note-card mt-7 rounded-2xl p-4" data-open="true">
              <div className="flex items-center justify-between font-mono text-[11px] text-accent">
                <span>Candidate snapshot</span>
                <span>2027 B.Tech CSE</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                Available for Full Stack Developer, React Frontend, and Software Engineer roles in Chennai or remote across India.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <dl className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openId === item.id;
                return (
                  <RevealBlock key={item.id} delay={idx * 60} offsetY={14}>
                    <div
                      data-open={isOpen ? 'true' : 'false'}
                      className="recruiter-note-card relative overflow-hidden rounded-2xl px-5 py-4 sm:px-6 sm:py-5"
                    >
                      {isOpen && (
                        <span
                          aria-hidden="true"
                          className="bg-blazer-deep absolute inset-y-4 left-0 w-[3px] rounded-r-full"
                        />
                      )}
                      <dt>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${item.id}`}
                          onClick={() => setOpenId(isOpen ? '' : item.id)}
                          className="flex w-full items-center justify-between gap-4 text-left text-base font-medium text-ink transition-colors duration-200 hover:text-accent md:text-lg"
                        >
                          <span className="flex items-baseline gap-3">
                            <span className="font-mono text-xs text-accent">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span>{item.question}</span>
                          </span>
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                              isOpen
                                ? 'border-accent bg-accent text-accent-ink'
                                : 'border-ink/15 bg-surface text-ink-secondary'
                            }`}
                          >
                            {isOpen ? (
                              <Minus className="h-3.5 w-3.5" strokeWidth={1.8} />
                            ) : (
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                            )}
                          </span>
                        </button>
                      </dt>
                      {isOpen && (
                        <dd
                          id={`faq-panel-${item.id}`}
                          className="mt-3 max-w-[66ch] border-t border-ink/10 pt-3 text-sm leading-relaxed text-ink-secondary md:text-base"
                        >
                          {item.answer}
                        </dd>
                      )}
                    </div>
                  </RevealBlock>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
