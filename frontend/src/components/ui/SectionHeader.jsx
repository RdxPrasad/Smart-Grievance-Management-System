export default function SectionHeader({ eyebrow, title, subtitle, right }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
      <div>
        {eyebrow && (
          <p className="font-mono text-xs font-medium text-[var(--accent)] tracking-wide uppercase mb-1">
            § {eyebrow}
          </p>
        )}
        <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{subtitle}</p>
        )}
      </div>
      {right && <div>{right}</div>}
    </div>
  );
}
