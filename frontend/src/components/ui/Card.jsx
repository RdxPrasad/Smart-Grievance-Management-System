export default function Card({ children, className = "", padding = "p-6" }) {
  return (
    <div
      className={`bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-default)] shadow-xs ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
