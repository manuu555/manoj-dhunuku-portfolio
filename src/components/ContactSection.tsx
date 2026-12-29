import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { usePortfolio } from '../store/PortfolioContext';
import { MagneticControl } from './MagneticControl';
import { ReflectiveCard3D } from './ReflectiveCard3D';
import { SectionMarker } from './SectionMarker';

interface FormErrors {
  name?: string | undefined;
  email?: string | undefined;
  subject?: string | undefined;
  message?: string | undefined;
}

const INQUIRY_TOPICS = [
  'Full-Stack Role',
  'Frontend / React',
  'AI / ML Integration',
  'Internship / Project',
];

function getChennaiTime(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(new Date());
  } catch {
    return 'IST';
  }
}

export function ContactSection() {
  const { profile } = usePortfolio();
  const reducedMotion = useReducedMotionPreference();

  const [copied, setCopied] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [localTime, setLocalTime] = useState(getChennaiTime);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [draftFallback, setDraftFallback] = useState<{
    name: string;
    email: string;
    subject: string;
    message: string;
    body: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const glassCardRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const nativeFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setLocalTime(getChennaiTime()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Soft mouse-tracked frosted glass sheen without tilting inputs while typing
  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const target = { x: 50, y: 38 };
    const current = { x: 50, y: 38 };
    let rafId = 0;

    const step = () => {
      rafId = 0;
      current.x += (target.x - current.x) * 0.1;
      current.y += (target.y - current.y) * 0.1;
      section.style.setProperty('--cx', `${current.x.toFixed(1)}%`);
      section.style.setProperty('--cy', `${current.y.toFixed(1)}%`);
      if (glassCardRef.current) {
        const rect = glassCardRef.current.getBoundingClientRect();
        if (rect.width && rect.height) {
          const sRect = section.getBoundingClientRect();
          const gx = (((current.x / 100) * sRect.width - (rect.left - sRect.left)) / rect.width) * 100;
          const gy = (((current.y / 100) * sRect.height - (rect.top - sRect.top)) / rect.height) * 100;
          glassCardRef.current.style.setProperty('--cx', `${gx.toFixed(1)}%`);
          glassCardRef.current.style.setProperty('--cy', `${gy.toFixed(1)}%`);
        }
      }
      if (Math.hypot(target.x - current.x, target.y - current.y) > 0.15) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = section.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      target.x = ((e.clientX - rect.left) / rect.width) * 100;
      target.y = ((e.clientY - rect.top) / rect.height) * 100;
      if (!rafId) rafId = window.requestAnimationFrame(step);
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      section.removeEventListener('pointermove', onMove);
    };
  }, [reducedMotion]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard access denied cleanly ignored
    }
  };

  const selectTopic = (topic: string) => {
    setSubject(topic);
    if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = 'Enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (subject.trim().length < 2) {
      next.subject = 'Enter a brief subject.';
    }
    if (message.trim().length < 2) {
      next.message = 'Enter your message.';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setDraftFallback(null);
    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      else if (nextErrors.subject) subjectRef.current?.focus();
      else if (nextErrors.message) messageRef.current?.focus();
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();
    const formattedBody = `Hi Manoj,\n\nFrom: ${cleanName} (${cleanEmail})\n\n${cleanMessage}`;

    const configuredTarget = profile.contactEndpoint.trim();
    const isUrl = /^https?:\/\//i.test(configuredTarget);
    const isWeb3FormsKey = Boolean(configuredTarget) && !isUrl;
    const targetEndpoint = isUrl
      ? configuredTarget
      : isWeb3FormsKey
        ? 'https://api.web3forms.com/submit'
        : `https://formsubmit.co/ajax/${profile.email}`;

    setSubmitting(true);
    try {
      const payload = isWeb3FormsKey
        ? {
            access_key: configuredTarget,
            name: cleanName,
            email: cleanEmail,
            subject: cleanSubject,
            from_name: `${cleanName} via Portfolio`,
            message: cleanMessage,
          }
        : isUrl
          ? {
              name: cleanName,
              email: cleanEmail,
              subject: cleanSubject,
              message: cleanMessage,
            }
          : {
              name: cleanName,
              email: cleanEmail,
              subject: cleanSubject,
              _subject: `Portfolio Contact: ${cleanSubject}`,
              _replyto: cleanEmail,
              message: cleanMessage,
            };

      const res = await fetch(targetEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean | string;
        message?: string;
      } | null;

      if (!res.ok) {
        throw new Error(`Submission returned ${res.status}`);
      }

      if (!isUrl && data && (data.success === false || data.success === 'false')) {
        const needsActivation =
          typeof data.message === 'string' &&
          data.message.toLowerCase().includes('activat');
        setDraftFallback({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
          body: formattedBody,
        });
        setStatusMessage({
          kind: 'info',
          text: needsActivation
            ? import.meta.env.DEV
              ? `Browser relay needs one-time activation: click "Send via FormSubmit" below (opens FormSubmit confirmation once), or paste a Web3Forms key in Owner Studio.`
              : `Click "Send via FormSubmit" below to activate email delivery, or write to me directly via Gmail.`
            : `Email relay noticed (${data.message ?? 'setup pending'}). Choose a direct send option below:`,
        });
        return;
      }

      setStatusMessage({
        kind: 'success',
        text: `Message sent directly to ${profile.email}.`,
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setDraftFallback({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        body: formattedBody,
      });
      setStatusMessage({
        kind: 'error',
        text: `Background HTTPS relay could not complete here. Send immediately using Gmail Web, native FormSubmit post, or Copy below:`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const copyFormattedDraft = async () => {
    if (!draftFallback) return;
    try {
      await navigator.clipboard.writeText(
        `To: ${profile.email}\nSubject: ${draftFallback.subject}\n\n${draftFallback.body}`,
      );
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2200);
    } catch {
      // Clipboard blocked cleanly ignored
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="contact-glass-stage relative overflow-hidden rounded-t-[2.25rem] border-t border-white/10 py-20 md:py-28"
    >
      <div className="container-shell relative z-10">
        <SectionMarker index="06" label="Contact" tone="slate" />

        <div className="mt-4 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Editorial Intro + Subtle Reflective 3D Glass Pass */}
          <div className="lg:col-span-5">
            <h2
              className="text-slate-ink"
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(2.2rem, 3.2vw, 3.35rem)',
                lineHeight: 1.03,
                letterSpacing: '-0.02em',
                fontWeight: 500,
              }}
            >
              Let&apos;s work together
            </h2>
            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-slate-secondary sm:text-base">
              Open for Full Stack, Frontend, or AI Engineering roles. Connect directly or drop a
              note.
            </p>

            <ReflectiveCard3D
              variant="carbon"
              tiltMax={3}
              className="contact-liquid-glass mt-7 rounded-2xl p-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] text-blazer">
                    <span className="h-1.5 w-1.5 rounded-full bg-blazer" aria-hidden="true" />
                    <span>{profile.availability}</span>
                  </span>
                  <h3
                    className="mt-1.5 text-2xl font-medium tracking-tight text-slate-ink"
                    style={{ fontFamily: 'var(--font-editorial)' }}
                  >
                    {profile.displayName}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-secondary">{profile.title}</p>
                </div>

                <div className="text-right font-mono text-[10px] text-slate-muted">
                  <span className="inline-flex items-center gap-1 text-slate-ink">
                    <Clock className="h-3 w-3 text-blazer" strokeWidth={1.6} />
                    <span>{localTime}</span>
                  </span>
                  <span className="mt-0.5 block">IST</span>
                </div>
              </div>

              <dl className="mt-4 divide-y divide-white/10 border-b border-white/10">
                <div className="flex items-center justify-between gap-3 py-3">
                  <dt className="sr-only">Email</dt>
                  <dd className="flex items-center gap-2 text-xs font-medium text-slate-ink sm:text-sm">
                    <Mail className="h-4 w-4 shrink-0 text-blazer" strokeWidth={1.6} />
                    <a
                      href={`mailto:${profile.email}`}
                      className="break-all no-underline transition-colors duration-200 hover:text-blazer"
                    >
                      {profile.email}
                    </a>
                  </dd>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label="Copy email address"
                    className="contact-glass-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] text-slate-ink transition-colors duration-200 hover:border-blazer hover:text-blazer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-blazer" strokeWidth={1.8} />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-blazer" strokeWidth={1.5} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2 py-3 text-xs text-slate-secondary sm:text-sm">
                  <dt className="sr-only">Location</dt>
                  <dd className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-blazer" strokeWidth={1.5} />
                    <span>{profile.location}</span>
                  </dd>
                </div>

                {profile.phone.trim() && (
                  <div className="flex items-center gap-2 py-3 text-xs text-slate-secondary sm:text-sm">
                    <dt className="sr-only">Phone</dt>
                    <dd className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-blazer" strokeWidth={1.5} />
                      <a
                        href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                        className="no-underline transition-colors duration-200 hover:text-slate-ink"
                      >
                        {profile.phone}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <MagneticControl
                  as="a"
                  strength={0.22}
                  href={profile.resumePdfUrl || '/Dhunuku_Manoj_Resume.pdf'}
                  download="Dhunuku_Manoj_Resume.pdf"
                  className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full bg-slate-ink px-4 py-1.5 text-xs font-semibold text-slate-stage no-underline transition-colors duration-200 hover:bg-blazer"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>Download Resume</span>
                </MagneticControl>

                {profile.githubUrl && (
                  <MagneticControl
                    as="a"
                    strength={0.2}
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-glass-pill inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs no-underline transition-colors duration-200 hover:border-blazer hover:text-blazer"
                  >
                    <Github className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>GitHub</span>
                  </MagneticControl>
                )}

                {profile.linkedinUrl && (
                  <MagneticControl
                    as="a"
                    strength={0.2}
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-glass-pill inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs no-underline transition-colors duration-200 hover:border-blazer hover:text-blazer"
                  >
                    <Linkedin className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>LinkedIn</span>
                  </MagneticControl>
                )}
              </div>
            </ReflectiveCard3D>
          </div>

          {/* Right Column: Steady Frosted Glass Form with Interactive Optical Surface */}
          <div className="lg:col-span-7">
            <div
              ref={glassCardRef}
              className="contact-liquid-glass relative overflow-hidden rounded-2xl p-6 md:p-8"
            >
              <div
                aria-hidden="true"
                className="contact-glass-sheen pointer-events-none absolute inset-0"
              />

              <form onSubmit={handleSubmit} noValidate className="relative z-10">
                {/* 1-Click Intent Selector Pills */}
                <div className="mb-5 border-b border-white/10 pb-4">
                  <p className="mb-2.5 font-mono text-[10px] text-blazer">
                    Quick select topic
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {INQUIRY_TOPICS.map((topic) => {
                      const active = subject === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => selectTopic(topic)}
                          aria-pressed={active}
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                            active
                              ? 'border-blazer bg-blazer font-semibold text-slate-stage'
                              : 'border-white/14 bg-white/[0.04] text-slate-secondary hover:border-blazer/60 hover:text-slate-ink'
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-slate-ink">
                      Name
                    </label>
                    <input
                      ref={nameRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Your name"
                      className="contact-glass-input mt-1.5 min-h-[46px] w-full rounded-lg px-3.5 text-base placeholder:text-slate-muted transition-colors duration-200 focus:border-blazer focus:outline-none"
                    />
                    <p className="mt-1 min-h-[18px] text-xs text-danger">
                      {errors.name ?? ''}
                    </p>
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-slate-ink">
                      Email
                    </label>
                    <input
                      ref={emailRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="you@company.com"
                      className="contact-glass-input mt-1.5 min-h-[46px] w-full rounded-lg px-3.5 text-base placeholder:text-slate-muted transition-colors duration-200 focus:border-blazer focus:outline-none"
                    />
                    <p className="mt-1 min-h-[18px] text-xs text-danger">
                      {errors.email ?? ''}
                    </p>
                  </div>
                </div>

                <div className="mt-2">
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-ink">
                    Subject
                  </label>
                  <input
                    ref={subjectRef}
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                    }}
                    placeholder="Full Stack Role or Project Collaboration"
                    className="contact-glass-input mt-1.5 min-h-[46px] w-full rounded-lg px-3.5 text-base placeholder:text-slate-muted transition-colors duration-200 focus:border-blazer focus:outline-none"
                  />
                  <p className="mt-1 min-h-[18px] text-xs text-danger">
                    {errors.subject ?? ''}
                  </p>
                </div>

                <div className="mt-2">
                  <label htmlFor="contact-message" className="block text-sm font-medium text-slate-ink">
                    Message
                  </label>
                  <textarea
                    ref={messageRef}
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Share role details, project scope, or timeline"
                    className="contact-glass-input mt-1.5 w-full rounded-lg p-3.5 text-base placeholder:text-slate-muted transition-colors duration-200 focus:border-blazer focus:outline-none"
                  />
                  <p className="mt-1 min-h-[18px] text-xs text-danger">
                    {errors.message ?? ''}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                  <MagneticControl
                    type="submit"
                    disabled={submitting}
                    strength={0.26}
                    className="group inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full bg-slate-ink px-6 py-2.5 text-sm font-semibold text-slate-stage transition-colors duration-200 hover:bg-blazer disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    <Send
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.6}
                    />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </MagneticControl>

                  <span className="font-mono text-xs text-slate-muted">
                    {profile.contactEndpoint
                      ? 'Custom HTTPS endpoint active'
                      : `Direct to ${profile.email}`}
                  </span>
                </div>

                {statusMessage && (
                  <div
                    role="status"
                    className={`mt-4 rounded-xl border p-4 text-sm ${
                      statusMessage.kind === 'error'
                        ? 'border-danger/40 bg-danger/15 text-slate-ink'
                        : 'border-blazer/45 bg-slate-stage/80 text-slate-ink'
                    }`}
                  >
                    <p>{statusMessage.text}</p>

                    {draftFallback && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => nativeFormRef.current?.submit()}
                          className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full bg-blazer px-4 py-1.5 text-xs font-semibold text-slate-stage transition-colors duration-200 hover:bg-slate-ink"
                        >
                          <Send className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>Send via FormSubmit</span>
                        </button>

                        <a
                          href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                            profile.email,
                          )}&su=${encodeURIComponent(
                            draftFallback.subject,
                          )}&body=${encodeURIComponent(draftFallback.body)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full bg-slate-ink px-4 py-1.5 text-xs font-semibold text-slate-stage no-underline transition-colors duration-200 hover:bg-blazer"
                        >
                          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>Open in Gmail</span>
                        </a>

                        <button
                          type="button"
                          onClick={copyFormattedDraft}
                          className="contact-glass-pill inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 hover:border-slate-signal"
                        >
                          {copiedDraft ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-slate-signal" strokeWidth={1.7} />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-slate-signal" strokeWidth={1.6} />
                              <span>Copy Message</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </form>

              {draftFallback && (
                <form
                  ref={nativeFormRef}
                  action={`https://formsubmit.co/${profile.email}`}
                  method="POST"
                  target="_blank"
                  className="hidden"
                >
                  <input type="hidden" name="name" value={draftFallback.name} />
                  <input type="hidden" name="email" value={draftFallback.email} />
                  <input type="hidden" name="subject" value={draftFallback.subject} />
                  <input
                    type="hidden"
                    name="_subject"
                    value={`Portfolio Contact: ${draftFallback.subject}`}
                  />
                  <input type="hidden" name="message" value={draftFallback.message} />
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
