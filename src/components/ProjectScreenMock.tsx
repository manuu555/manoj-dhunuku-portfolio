import type { ProjectItem } from '../types/portfolio';

interface ProjectScreenMockProps {
  project: ProjectItem;
  isReflection?: boolean;
}

export function ProjectScreenMock({
  project,
  isReflection = false,
}: ProjectScreenMockProps) {
  if (project.screenshotUrl) {
    return (
      <div className="mock-screen-cream relative h-full w-full overflow-hidden">
        <img
          src={project.screenshotUrl}
          alt={isReflection ? '' : `${project.title} preview`}
          className="h-full w-full object-cover object-top"
        />
        <div className="bg-cream-paper/92 absolute inset-x-0 bottom-0 border-t border-ink/10 px-5 py-3 text-ink">
          <p
            className="truncate text-lg font-semibold tracking-tight sm:text-2xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            {project.title}
          </p>
        </div>
      </div>
    );
  }

  // Card 1: Cool Sky Periwinkle Pipeline Split (JobPilot AI)
  if (project.previewVariant === 'jobpilot') {
    const stageLabels = ['Role Discovery', 'Application Pipeline', 'Resume Tailoring'];
    return (
      <div className="mock-screen-mist relative flex h-full w-full flex-col justify-between overflow-hidden p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-ink/12 pb-2 font-mono text-[9px] text-ink-secondary sm:text-[10px]">
          <span className="font-semibold text-ink">{project.title}</span>
          <span>{project.techStack.slice(0, 3).join(' / ')}</span>
        </div>

        <div className="my-auto grid grid-cols-12 items-center gap-3 py-1.5 sm:gap-4">
          <div className="col-span-5 space-y-2">
            <span className="inline-block rounded-full border border-blazer-deep/25 px-2 py-0.5 font-mono text-[8px] font-medium text-blazer-deep">
              {project.category}
            </span>
            <p
              className="line-clamp-2 text-lg font-semibold leading-tight text-ink sm:text-xl"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              {project.subtitle}
            </p>
            <div className="flex flex-wrap gap-1 pt-0.5">
              {project.techStack.slice(0, 3).map((tech) => (
                <span
                  key={tech}
                  className="mock-screen-mist-card rounded border border-ink/10 px-1.5 py-0.5 font-mono text-[8px] text-ink-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="col-span-7 space-y-2">
            {project.features.slice(0, 3).map((feat, idx) => (
              <div
                key={feat}
                className="mock-screen-mist-card rounded-lg border border-ink/10 px-3 py-2"
              >
                <div className="flex items-center justify-between font-mono text-[8px] font-medium text-blazer-deep">
                  <span>0{idx + 1} / {stageLabels[idx] ?? 'Stage'}</span>
                  <span>Ready</span>
                </div>
                <p className="mt-1 line-clamp-1 text-[9px] text-ink-secondary sm:text-[10px]">
                  {feat}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-ink/12 pt-2">
          <span
            className="text-xl font-semibold tracking-tight text-ink sm:text-2xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            {project.title}
          </span>
          <span className="font-mono text-[9px] text-blazer-deep">{project.status}</span>
        </div>
      </div>
    );
  }

  // Card 2: Warm Champagne Sandstone Editorial Document Split (AI Resume Builder)
  if (project.previewVariant === 'resumebuilder') {
    return (
      <div className="mock-screen-linen relative flex h-full w-full flex-col justify-between overflow-hidden p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-ink/12 pb-2 font-mono text-[9px] text-ink-secondary sm:text-[10px]">
          <span className="font-semibold text-ink">{project.title}</span>
          <span>{project.techStack.slice(0, 4).join(' / ')}</span>
        </div>

        <div className="my-auto grid grid-cols-12 items-center gap-3 py-1.5 sm:gap-4">
          <div className="col-span-7 grid grid-cols-2 gap-2">
            <div className="mock-screen-linen-card rounded-lg border border-ink/10 p-2.5">
              <span
                className="font-mono text-[8px] font-medium"
                style={{ color: 'var(--screen-linen-accent)' }}
              >
                Templates
              </span>
              <div
                className="mt-1 text-2xl font-semibold tabular-nums text-ink"
                style={{ fontFamily: 'var(--font-editorial)' }}
              >
                16
              </div>
              <span className="text-[9px] text-ink-secondary">Live multi-step</span>
            </div>

            <div className="mock-screen-linen-card rounded-lg border border-ink/10 p-2.5">
              <span
                className="font-mono text-[8px] font-medium"
                style={{ color: 'var(--screen-linen-accent)' }}
              >
                AI Assist
              </span>
              <div
                className="mt-1 text-lg font-medium leading-tight text-ink sm:text-xl"
                style={{ fontFamily: 'var(--font-editorial)' }}
              >
                Groq LLM
              </div>
              <span className="text-[9px] text-ink-secondary">ATS score analyzer</span>
            </div>

            <div className="mock-screen-linen-card col-span-2 flex items-center justify-between rounded-lg border border-ink/10 px-3 py-2 font-mono text-[9px] text-ink-secondary">
              <span>JWT + RBAC Admin + Razorpay</span>
              <span style={{ color: 'var(--screen-linen-accent)' }}>AWS EC2</span>
            </div>
          </div>

          <div className="mock-screen-linen-card col-span-5 rounded-lg border border-ink/12 p-3">
            <div className="flex items-center justify-between border-b border-ink/10 pb-1.5 font-mono text-[8px]">
              <span className="font-semibold text-ink">Resume Preview</span>
              <span style={{ color: 'var(--screen-linen-accent)' }}>PDF</span>
            </div>
            <div className="mt-2 space-y-1.5">
              <div className="h-2 w-3/4 rounded bg-ink/80" />
              <div className="h-1.5 w-1/2 rounded bg-ink/25" />
              <div className="mt-2 h-1.5 w-full rounded bg-ink/15" />
              <div className="h-1.5 w-5/6 rounded bg-ink/15" />
              <div className="h-1.5 w-2/3 rounded bg-ink/15" />
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-ink/12 pt-2">
          <span
            className="text-xl font-semibold tracking-tight text-ink sm:text-2xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            {project.subtitle}
          </span>
          <span
            className="font-mono text-[9px] font-medium"
            style={{ color: 'var(--screen-linen-accent)' }}
          >
            {project.status}
          </span>
        </div>
      </div>
    );
  }

  // Card 3: Crisp Ivory Cream Gallery Screen (Food Recognition & Calorie Estimation)
  if (project.previewVariant === 'foodvision') {
    return (
      <div className="mock-screen-cream relative flex h-full w-full flex-col justify-between overflow-hidden p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-ink/12 pb-2 font-mono text-[9px] text-ink-secondary sm:text-[10px]">
          <span className="font-semibold text-ink">{project.title}</span>
          <span>{project.techStack.slice(0, 3).join(' / ')}</span>
        </div>

        <div className="my-auto grid grid-cols-3 gap-2.5 py-2 sm:gap-3">
          <div className="mock-screen-cream-card flex flex-col justify-between rounded-lg border border-ink/12 p-2.5 sm:p-3">
            <span className="font-mono text-[8px] text-ink-secondary">ViT Model</span>
            <div
              className="mt-2 text-2xl font-semibold tabular-nums text-ink sm:text-3xl"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              85%
            </div>
            <span className="mt-1 text-[9px] text-ink-secondary">Classification accuracy</span>
          </div>

          <div className="mock-screen-cream-card flex flex-col justify-between rounded-lg border border-ink/12 p-2.5 sm:p-3">
            <span className="font-mono text-[8px] text-ink-secondary">Zero-Shot</span>
            <div
              className="mt-2 text-lg font-medium leading-tight text-ink sm:text-xl"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              CLIP Pipeline
            </div>
            <span className="mt-1 text-[9px] text-ink-secondary">Unseen food categories</span>
          </div>

          <div className="mock-screen-cream-card flex flex-col justify-between rounded-lg border border-ink/12 p-2.5 sm:p-3">
            <span className="font-mono text-[8px] text-ink-secondary">Estimator</span>
            <div
              className="mt-2 text-lg font-medium leading-tight text-ink sm:text-xl"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              Calorie Map
            </div>
            <span className="mt-1 text-[9px] text-ink-secondary">Nutrition output</span>
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-ink/12 pt-2">
          <span
            className="text-xl font-semibold tracking-tight text-ink sm:text-2xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            Food Vision &amp; Calories
          </span>
          <span className="font-mono text-[9px] text-muted">{project.status}</span>
        </div>
      </div>
    );
  }

  // Card 4: Botanical Eucalyptus Sage Storefront (FarmFresh)
  if (project.previewVariant === 'farmfresh') {
    return (
      <div className="mock-screen-sage relative flex h-full w-full flex-col justify-between overflow-hidden p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-ink/12 pb-2 font-mono text-[9px] text-ink-secondary sm:text-[10px]">
          <span className="font-semibold text-ink">{project.title}</span>
          <span>{project.techStack.slice(0, 3).join(' / ')}</span>
        </div>

        <div className="my-auto grid grid-cols-3 gap-2.5 py-2">
          {project.features.slice(0, 3).map((feat, idx) => (
            <div
              key={feat}
              className="mock-screen-sage-card flex flex-col justify-between rounded-lg border border-ink/10 p-2.5"
            >
              <span
                className="font-mono text-[8px] font-medium"
                style={{ color: 'var(--screen-sage-accent)' }}
              >
                0{idx + 1}
              </span>
              <p className="mt-1.5 line-clamp-3 text-[9px] leading-snug text-ink-secondary sm:text-[10px]">
                {feat}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-end justify-between border-t border-ink/12 pt-2">
          <span
            className="text-xl font-semibold tracking-tight text-ink sm:text-2xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            FarmFresh Storefront
          </span>
          <span
            className="font-mono text-[9px] font-medium"
            style={{ color: 'var(--screen-sage-accent)' }}
          >
            {project.status}
          </span>
        </div>
      </div>
    );
  }

  // Card 5 & Future Custom Projects: Brushed Metallic Silver-Blue Gallery Frame
  return (
    <div className="mock-screen-pearl relative flex h-full w-full flex-col justify-between overflow-hidden p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-ink/12 pb-2 font-mono text-[9px] text-ink-secondary sm:text-[10px]">
        <span className="font-semibold text-ink">{project.title}</span>
        <span>{project.techStack.slice(0, 3).join(' / ')}</span>
      </div>

      <div className="my-auto grid grid-cols-12 items-center gap-3 py-1.5">
        <div className="mock-screen-pearl-card col-span-5 flex h-full flex-col justify-between rounded-lg border border-ink/12 p-3">
          <span className="font-mono text-[8px] font-medium text-blazer-deep">
            {project.category}
          </span>
          <p
            className="mt-1 line-clamp-2 text-base font-semibold leading-tight text-ink sm:text-lg"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            {project.title}
          </p>
          <p className="mt-1 line-clamp-2 text-[9px] leading-snug text-ink-secondary">
            {project.description}
          </p>
        </div>

        <div className="col-span-7 space-y-2">
          {(project.features.length ? project.features : [project.description])
            .slice(0, 3)
            .map((feat, idx) => (
              <div
                key={feat}
                className="mock-screen-pearl-card flex items-start gap-2 rounded-lg border border-ink/10 px-2.5 py-2"
              >
                <span className="font-mono text-[8px] font-medium text-blazer-deep">
                  0{idx + 1}
                </span>
                <p className="line-clamp-1 text-[9px] leading-snug text-ink-secondary sm:text-[10px]">
                  {feat}
                </p>
              </div>
            ))}
        </div>
      </div>

      <div className="flex items-end justify-between border-t border-ink/12 pt-2">
        <span
          className="text-xl font-semibold tracking-tight text-ink sm:text-2xl"
          style={{ fontFamily: 'var(--font-editorial)' }}
        >
          {project.subtitle || project.title}
        </span>
        <span className="font-mono text-[9px] font-medium text-blazer-deep">
          {project.status}
        </span>
      </div>
    </div>
  );
}
