interface SectionMarkerProps {
  index: string;
  label: string;
  tone?: 'light' | 'dark' | 'slate' | 'steel' | 'brass' | 'paper';
  className?: string;
}

export function SectionMarker({
  index,
  label,
  tone = 'light',
  className = '',
}: SectionMarkerProps) {
  const dotClass =
    tone === 'paper'
      ? 'bg-paper-sheet'
      : tone === 'brass'
        ? 'bg-brass'
        : tone === 'dark'
          ? 'bg-burn'
          : tone === 'slate'
            ? 'bg-slate-signal'
            : tone === 'steel'
              ? 'bg-skill-console'
              : 'bg-accent';

  const indexClass =
    tone === 'paper'
      ? 'text-paper-sheet'
      : tone === 'brass'
        ? 'text-brass'
        : tone === 'dark'
          ? 'text-burn'
          : tone === 'slate'
            ? 'text-slate-signal'
            : tone === 'steel'
              ? 'text-skill-console'
              : 'text-accent';

  const labelClass =
    tone === 'paper'
      ? 'text-paper-sheet/90'
      : tone === 'brass'
        ? 'text-exhibit-dim'
        : tone === 'dark'
          ? 'text-carbon-secondary'
          : tone === 'slate'
            ? 'text-slate-secondary'
            : tone === 'steel'
              ? 'text-skill-accent'
              : 'text-muted';

  const lineClass =
    tone === 'paper'
      ? 'bg-white/30'
      : tone === 'brass'
        ? 'bg-brass/25'
        : tone === 'dark'
          ? 'bg-white/12'
          : tone === 'slate'
            ? 'bg-white/12'
            : tone === 'steel'
              ? 'bg-skill-rule'
              : 'bg-ink/12';

  return (
    <div className={`mb-4 flex items-center gap-2.5 font-mono text-xs ${className}`}>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
      <span className={`font-medium ${indexClass}`}>{index}</span>
      <span className={`h-px w-5 shrink-0 ${lineClass}`} aria-hidden="true" />
      <span className={labelClass}>{label}</span>
      <span className={`h-px flex-1 ${lineClass}`} aria-hidden="true" />
    </div>
  );
}
