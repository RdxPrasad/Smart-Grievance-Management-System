export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-[var(--bg-surface)] rounded-2xl border border-dashed border-[var(--border-default)] p-10 text-center flex flex-col items-center">
      {Icon && (
        <div className="w-11 h-11 rounded-xl bg-[var(--accent-tint)] text-[var(--accent)] flex items-center justify-center mb-3">
          <Icon size={22} />
        </div>
      )}
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--text-muted)] mt-1 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
