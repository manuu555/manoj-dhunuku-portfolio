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
        <div className="bg-cream-paper/92 absolute inset-x-0 bottom-0 border-t border-ink/10 px-3 py-2 text-ink sm:px-5 sm:py-3">
          <p
            className="truncate text-sm font-semibold tracking-tight sm:text-xl lg:text-2xl"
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
      <div className="mock-screen-mist relative flex h-full w-full flex-col justify-between overflow-hidden p-2.5 sm:p-3.5 lg:p-4">
        <div className="flex items-center justify-between gap-2 border-b border-ink/12 pb-1 font-mono text-[8px] text-ink-secondary sm:pb-2 sm:text-[10px]">
          <span className="truncate font-semibold text-ink">{project.title}</span>
          <span className="shrink-0">{project.techStack.slice(0, 3).join(' / ')}</span>
        </div>

        <div className="my-auto grid grid-cols-12 items-center gap-2 py-1 sm:gap-4 sm:py-1.5">
          <div className="col-span-5 space-y-1 sm:space-y-2">
            <span className="inline-block rounded-full border border-blazer-deep/25 px-1.5 py-0.5 font-mono text-[7px] font-medium text-blazer-deep sm:px-2 sm:text-[8px]">
              {project.category}
            </span>
            <p
              className="line-clamp-2 text-sm font-semibold leading-tight text-ink sm:text-lg lg:text-xl"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              {project.subtitle}
            </p>
            <div className="hidden flex-wrap gap-1 pt-0.5 sm:flex">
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

          <div className="col-span-7 space-y-1 sm:space-y-2">
            {project.features.slice(0, 3).map((feat, idx) => (
              <div
                key={feat}
                className="mock-screen-mist-card rounded-md border border-ink/10 px-2 py-1 sm:rounded-lg sm:px-3 sm:py-2"
              >
                <div className="flex items-center justify-between font-mono text-[7px] font-medium text-blazer-deep sm:text-[8px]">
                  <span>0{idx + 1} / {stageLabels[idx] ?? 'Stage'}</span>
                  <span>Ready</span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-[8px] text-ink-secondary sm:mt-1 sm:text-[10px]">
                  {feat}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-ink/12 pt-1 sm:pt-2">
          <span
            className="text-sm font-semibold tracking-tight text-ink sm:text-xl lg:text-2xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            {project.title}
          </span>
          <span className="font-mono text-[8px] text-blazer-deep sm:text-[9px]">{project.status}</span>
        </div>
      </div>
    );
  }

  // Card 2: Warm Champagne Sandstone Editorial Document Split (AI Resume Builder)
  if (project.previewVariant === 'resumebuilder') {
    return (
      <div className="mock-screen-linen relative flex h-full w-full flex-col justify-between overflow-hidden p-2.5 sm:p-4 lg:p-5">
        <div className="flex items-center justify-between gap-2 border-b border-ink/12 pb-1 font-mono text-[8px] text-ink-secondary sm:pb-2 sm:text-[10px]">
          <span className="truncate font-semibold text-ink">{project.title}</span>
          <span className="truncate">{project.techStack.slice(0, 4).join(' / ')}</span>
        </div>

        <div className="my-auto grid grid-cols-12 items-center gap-2 py-1 sm:gap-4 sm:py-1.5">
          <div className="col-span-7 grid grid-cols-2 gap-1.5 sm:gap-2">
            <div className="mock-screen-linen-card rounded-md border border-ink/10 p-1.5 sm:rounded-lg sm:p-2.5">
              <span
                className="font-mono text-[7px] font-medium sm:text-[8px]"
                style={{ color: 'var(--screen-linen-accent)' }}
              >
                Templates
              </span>
              <div
                className="mt-0.5 text-lg font-semibold tabular-nums text-ink sm:mt-1 sm:text-2xl"
                style={{ fontFamily: 'var(--font-editorial)' }}
              >
                16
              </div>
              <span className="text-[8px] text-ink-secondary sm:text-[9px]">Live multi-step</span>
            </div>

            <div className="mock-screen-linen-card rounded-md border border-ink/10 p-1.5 sm:rounded-lg sm:p-2.5">
              <span
                className="font-mono text-[7px] font-medium sm:text-[8px]"
                style={{ color: 'var(--screen-linen-accent)' }}
              >
                AI Assist
              </span>
              <div
                className="mt-0.5 text-sm font-medium leading-tight text-ink sm:mt-1 sm:text-lg lg:text-xl"
                style={{ fontFamily: 'var(--font-editorial)' }}
              >
                Groq LLM
              </div>
              <span className="text-[8px] text-ink-secondary sm:text-[9px]">ATS analyzer</span>
            </div>

            <div className="mock-screen-linen-card col-span-2 flex items-center justify-between rounded-md border border-ink/10 px-2 py-1 font-mono text-[8px] text-ink-secondary sm:rounded-lg sm:px-3 sm:py-2 sm:text-[9px]">
              <span className="truncate">JWT + RBAC Admin + Razorpay</span>
              <span className="shrink-0 pl-1" style={{ color: 'var(--screen-linen-accent)' }}>AWS EC2</span>
            </div>
          </div>

          <div className="mock-screen-linen-card col-span-5 rounded-md border border-ink/12 p-2 sm:rounded-lg sm:p-3">
            <div className="flex items-center justify-between border-b border-ink/10 pb-1 font-mono text-[7px] sm:pb-1.5 sm:text-[8px]">
              <span className="font-semibold text-ink">Resume Preview</span>
              <span style={{ color: 'var(--screen-linen-accent)' }}>PDF</span>
            </div>
            <div className="mt-1.5 space-y-1 sm:mt-2 sm:space-y-1.5">
              <div className="h-1.5 w-3/4 rounded bg-ink/80 sm:h-2" />
              <div className="h-1 w-1/2 rounded bg-ink/25 sm:h-1.5" />
              <div className="mt-1.5 h-1 w-full rounded bg-ink/15 sm:mt-2 sm:h-1.5" />
              <div className="h-1 w-5/6 rounded bg-ink/15 sm:h-1.5" />
              <div className="h-1 w-2/3 rounded bg-ink/15 sm:h-1.5" />
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-ink/12 pt-1 sm:pt-2">
          <span
            className="truncate text-sm font-semibold tracking-tight text-ink sm:text-xl lg:text-2xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            {project.subtitle}
          </span>
          <span
            className="shrink-0 pl-2 font-mono text-[8px] font-medium sm:text-[9px]"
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
      <div className="mock-screen-cream relative flex h-full w-full flex-col justify-between overflow-hidden p-2.5 sm:p-4 lg:p-5">
        <div className="flex items-center justify-between gap-2 border-b border-ink/12 pb-1 font-mono text-[8px] text-ink-secondary sm:pb-2 sm:text-[10px]">
          <span className="truncate font-semibold text-ink">{project.title}</span>
          <span className="shrink-0">{project.techStack.slice(0, 3).join(' / ')}</span>
        </div>

        <div className="my-auto grid grid-cols-3 gap-1.5 py-1 sm:gap-3 sm:py-2">
          <div className="mock-screen-cream-card flex flex-col justify-between rounded-md border border-ink/12 p-2 sm:rounded-lg sm:p-3">
            <span className="font-mono text-[7px] text-ink-secondary sm:text-[8px]">ViT Model</span>
            <div
              className="mt-1 text-xl font-semibold tabular-nums text-ink sm:mt-2 sm:text-3xl"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              85%
            </div>
            <span className="mt-0.5 truncate text-[8px] text-ink-secondary sm:mt-1 sm:text-[9px]">Classification accuracy</span>
          </div>

          <div className="mock-screen-cream-card flex flex-col justify-between rounded-md border border-ink/12 p-2 sm:rounded-lg sm:p-3">
            <span className="font-mono text-[7px] text-ink-secondary sm:text-[8px]">Zero-Shot</span>
            <div
              className="mt-1 text-sm font-medium leading-tight text-ink sm:mt-2 sm:text-xl"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              CLIP Pipeline
            </div>
            <span className="mt-0.5 text-[8px] text-ink-secondary sm:mt-1 sm:text-[9px]">Unseen classes</span>
          </div>

          <div className="mock-screen-cream-card flex flex-col justify-between rounded-md border border-ink/12 p-2 sm:rounded-lg sm:p-3">
            <span className="font-mono text-[7px] text-ink-secondary sm:text-[8px]">Estimator</span>
            <div
              className="mt-1 text-sm font-medium leading-tight text-ink sm:mt-2 sm:text-xl"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              Calorie Map
            </div>
            <span className="mt-0.5 text-[8px] text-ink-secondary sm:mt-1 sm:text-[9px]">Nutrition output</span>
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-ink/12 pt-1 sm:pt-2">
          <span
            className="text-sm font-semibold tracking-tight text-ink sm:text-xl lg:text-2xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            Food Vision &amp; Calories
          </span>
          <span className="font-mono text-[8px] text-muted sm:text-[9px]">{project.status}</span>
        </div>
      </div>
    );
  }

  // Card 4: Botanical Eucalyptus Sage Storefront (FarmFresh)
  if (project.previewVariant === 'farmfresh') {
    return (
      <div className="mock-screen-sage relative flex h-full w-full flex-col justify-between overflow-hidden p-2.5 sm:p-4 lg:p-5">
        <div className="flex items-center justify-between gap-2 border-b border-ink/12 pb-1 font-mono text-[8px] text-ink-secondary sm:pb-2 sm:text-[10px]">
          <span className="truncate font-semibold text-ink">{project.title}</span>
          <span className="shrink-0">{project.techStack.slice(0, 3).join(' / ')}</span>
        </div>

        <div className="my-auto grid grid-cols-3 gap-1.5 py-1 sm:gap-2.5 sm:py-2">
          {project.features.slice(0, 3).map((feat, idx) => (
            <div
              key={feat}
              className="mock-screen-sage-card flex flex-col justify-between rounded-md border border-ink/10 p-1.5 sm:rounded-lg sm:p-2.5"
            >
              <span
                className="font-mono text-[7px] font-medium sm:text-[8px]"
                style={{ color: 'var(--screen-sage-accent)' }}
              >
                0{idx + 1}
              </span>
              <p className="mt-1 line-clamp-3 text-[8px] leading-snug text-ink-secondary sm:mt-1.5 sm:text-[10px]">
                {feat}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-end justify-between border-t border-ink/12 pt-1 sm:pt-2">
          <span
            className="text-sm font-semibold tracking-tight text-ink sm:text-xl lg:text-2xl"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            FarmFresh Storefront
          </span>
          <span
            className="font-mono text-[8px] font-medium sm:text-[9px]"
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
    <div className="mock-screen-pearl relative flex h-full w-full flex-col justify-between overflow-hidden p-2.5 sm:p-4 lg:p-5">
      <div className="flex items-center justify-between gap-2 border-b border-ink/12 pb-1 font-mono text-[8px] text-ink-secondary sm:pb-2 sm:text-[10px]">
        <span className="truncate font-semibold text-ink">{project.title}</span>
        <span className="shrink-0">{project.techStack.slice(0, 3).join(' / ')}</span>
      </div>

      <div className="my-auto grid grid-cols-12 items-center gap-2 py-1 sm:gap-3 sm:py-1.5">
        <div className="mock-screen-pearl-card col-span-5 flex h-full flex-col justify-between rounded-md border border-ink/12 p-2 sm:rounded-lg sm:p-3">
          <span className="font-mono text-[7px] font-medium text-blazer-deep sm:text-[8px]">
            {project.category}
          </span>
          <p
            className="mt-0.5 line-clamp-2 text-xs font-semibold leading-tight text-ink sm:mt-1 sm:text-base lg:text-lg"
            style={{ fontFamily: 'var(--font-editorial)' }}
          >
            {project.title}
          </p>
          <p className="mt-0.5 line-clamp-2 text-[8px] leading-snug text-ink-secondary sm:mt-1 sm:text-[9px]">
            {project.description}
          </p>
        </div>

        <div className="col-span-7 space-y-1 sm:space-y-2">
          {(project.features.length ? project.features : [project.description])
            .slice(0, 3)
            .map((feat, idx) => (
              <div
                key={feat}
                className="mock-screen-pearl-card flex items-start gap-1.5 rounded-md border border-ink/10 px-2 py-1 sm:gap-2 sm:rounded-lg sm:px-2.5 sm:py-2"
              >
                <span className="font-mono text-[7px] font-medium text-blazer-deep sm:text-[8px]">
                  0{idx + 1}
                </span>
                <p className="line-clamp-1 text-[8px] leading-snug text-ink-secondary sm:text-[10px]">
                  {feat}
                </p>
              </div>
            ))}
        </div>
      </div>

      <div className="flex items-end justify-between border-t border-ink/12 pt-1 sm:pt-2">
        <span
          className="truncate text-sm font-semibold tracking-tight text-ink sm:text-xl lg:text-2xl"
          style={{ fontFamily: 'var(--font-editorial)' }}
        >
          {project.subtitle || project.title}
        </span>
        <span className="shrink-0 pl-2 font-mono text-[8px] font-medium text-blazer-deep sm:text-[9px]">
          {project.status}
        </span>
      </div>
    </div>
  );
}
