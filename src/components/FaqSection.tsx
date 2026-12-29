import { useState, type ComponentType } from 'react';
import { ArrowUpRight, Briefcase, CheckCircle2, Compass, Cpu, GraduationCap } from 'lucide-react';
import { LineReveal, RevealBlock } from './MotionPrimitives';
import { SectionMarker } from './SectionMarker';

interface FaqItem {
  id: string;
  tag: string;
  question: string;
  answer: string;
  highlights: string[];
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'roles',
    tag: 'Availability',
    icon: Compass,
    question: 'What roles and locations are you looking for?',
    answer:
      'Open to Full Stack Developer, Frontend Developer (React & TypeScript), and entry-level Software Engineer roles or internships in Chennai or remotely across India.',
    highlights: ['Immediate availability', 'Chennai or Remote'],
  },
  {
    id: 'internship',
    tag: 'Internship Output',
    icon: Briefcase,
    question: 'What did you ship during your internship at UptoSkills?',
    answer:
      'From December 2025 to March 2026, I built 10+ reusable React components for an AI Resume Builder (cutting duplicate UI code by 30%), improved cross-device responsiveness, and integrated REST APIs in Agile sprints.',
    highlights: ['10+ React components', '30% less duplicate code'],
  },
  {
    id: 'graduation',
    tag: 'Academics',
    icon: GraduationCap,
    question: 'What is your college degree and academic record?',
    answer:
      'Pursuing B.Tech in Computer Science and Engineering at Dr. M.G.R. Educational and Research Institute (2023 to 2027) with an 8.2 CGPA, grounded in DSA, OOP, DBMS, and software design.',
    highlights: ['8.2 / 10 CGPA', 'Intermediate 87.9% · SSC 98%'],
  },
  {
    id: 'ai-work',
    tag: 'System Design',
    icon: Cpu,
    question: 'How do your AI Resume Builder and Food Vision projects work?',
    answer:
      'AI Resume Builder pairs 16 customizable templates, a multi-step editor, ATS analysis, JWT + RBAC auth, and Razorpay billing with Groq LLM suggestions hosted on AWS EC2 & S3. Food Recognition combines a fine-tuned ViT model (85% accuracy) with CLIP zero-shot classification.',
    highlights: ['JWT + RBAC + AWS EC2', 'ViT 85% + CLIP Zero-Shot'],
  },
];

export function FaqSection() {
  const [activeId, setActiveId] = useState<string>(FAQ_ITEMS[0].id);
  const activeItem = FAQ_ITEMS.find((item) => item.id === activeId) ?? FAQ_ITEMS[0];
  const ActiveIcon = activeItem.icon;
  const activeIndex = Math.max(0, FAQ_ITEMS.findIndex((item) => item.id === activeId));

  return (
    <section
      id="faq"
      className="recruiter-notes-stage relative overflow-x-clip pb-24 pt-14 text-paper-sheet md:pb-32 md:pt-20"
    >
      <div className="container-shell relative z-10">
        <SectionMarker index="05" label="Recruiter notes" tone="paper" />

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Editorial Summary + Frosted Glass Candidate Card */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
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

            {/* Glassmorphic Candidate Dossier Card */}
            <div className="recruiter-note-card mt-7 rounded-3xl p-5" data-open="true">
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3 font-mono text-[11px]">
                <span className="inline-flex items-center gap-2 text-paper-sheet">
                  <span className="h-2 w-2 rounded-full bg-burn" aria-hidden="true" />
                  <span>Open to hire</span>
                </span>
                <span className="text-paper-sheet/75">B.Tech CSE 2027</span>
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-paper-sheet/85">
                Ready for Full Stack Developer, React Frontend, and Software Engineer roles in
                Chennai or remote teams across India.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {['React & TypeScript', 'Node.js & SQL', '8.2 CGPA'].map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] text-paper-sheet"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Spotlight Glass Panel + Varied Glassmorphic Selector Bento */}
          <div className="space-y-4 lg:col-span-8">
            {/* 1. Primary Spotlight Glass Card (Rich Featured Frosted Panel) */}
            <RevealBlock offsetY={16}>
              <article
                data-open="true"
                className="recruiter-note-card relative overflow-hidden rounded-3xl p-6 sm:p-7 md:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
                  <div className="inline-flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/12 text-paper-sheet">
                      <ActiveIcon className="h-4.5 w-4.5" strokeWidth={1.7} />
                    </span>
                    <div>
                      <span className="block font-mono text-[10px] text-paper-sheet/70">
                        Note {String(activeIndex + 1).padStart(2, '0')} / {String(FAQ_ITEMS.length).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-xs font-medium text-paper-sheet">
                        {activeItem.tag}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {activeItem.highlights.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[11px] text-paper-sheet"
                      >
                        <CheckCircle2 className="h-3 w-3 text-burn" strokeWidth={1.8} />
                        <span>{chip}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <h3
                  className="mt-5 text-2xl font-medium tracking-tight text-paper-sheet sm:text-[1.75rem]"
                  style={{ fontFamily: 'var(--font-editorial)', lineHeight: 1.18 }}
                >
                  {activeItem.question}
                </h3>

                <p className="mt-3.5 max-w-[66ch] text-sm leading-relaxed text-paper-sheet/88 sm:text-base">
                  {activeItem.answer}
                </p>
              </article>
            </RevealBlock>

            {/* 2. Distinct Asymmetric Glassmorphic Topic Cards Grid */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {FAQ_ITEMS.map((item, idx) => {
                const isSelected = item.id === activeId;
                const Icon = item.icon;
                // Distinct visual silhouette rhythm across cards (top chamfer / pill accent / index badge)
                const isWideTopHighlight = idx === 0;
                return (
                  <RevealBlock key={item.id} delay={idx * 65} offsetY={14}>
                    <button
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      aria-pressed={isSelected}
                      data-open={isSelected ? 'true' : 'false'}
                      className={`recruiter-note-card group flex h-full w-full flex-col justify-between p-4 text-left hover:-translate-y-0.5 sm:p-5 ${
                        isWideTopHighlight
                          ? 'rounded-2xl rounded-tr-[1.75rem]'
                          : idx === 1
                            ? 'rounded-2xl rounded-bl-[1.75rem]'
                            : idx === 2
                              ? 'rounded-2xl rounded-tl-[1.75rem]'
                              : 'rounded-2xl rounded-br-[1.75rem]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex items-center gap-2 font-mono text-[11px] text-paper-sheet/80">
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors duration-200 ${
                              isSelected
                                ? 'border-white/40 bg-white/20 text-paper-sheet'
                                : 'border-white/18 bg-white/8 text-paper-sheet/80 group-hover:text-paper-sheet'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" strokeWidth={1.7} />
                          </span>
                          <span>
                            {String(idx + 1).padStart(2, '0')} / {item.tag}
                          </span>
                        </span>

                        <span
                          aria-hidden="true"
                          className={`flex h-6 w-6 items-center justify-center rounded-full border transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                            isSelected
                              ? 'border-white/50 bg-paper-sheet text-ink'
                              : 'border-white/20 text-paper-sheet/75'
                          }`}
                        >
                          <ArrowUpRight className="h-3 w-3" strokeWidth={1.9} />
                        </span>
                      </div>

                      <div className="mt-3.5">
                        <p className="text-sm font-medium leading-snug text-paper-sheet sm:text-base">
                          {item.question}
                        </p>
                        <p className="mt-1.5 font-mono text-[10px] text-paper-sheet/70">
                          {item.highlights[0]}
                        </p>
                      </div>
                    </button>
                  </RevealBlock>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
