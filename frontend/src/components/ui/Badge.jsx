export function PriorityBadge({ priority }) {
  const styles = {
    Urgent: "bg-red-50 text-red-700 border-red-200",
    High: "bg-orange-50 text-orange-700 border-orange-200",
    Medium: "bg-amber-50 text-amber-700 border-amber-200",
    Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[priority] || "bg-slate-100 text-slate-700 border-slate-200"
      }`}
    >
      {priority}
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    Open: "bg-slate-100 text-slate-700 border-slate-200",
    Submitted: "bg-slate-100 text-slate-700 border-slate-200",
    "In Review": "bg-indigo-50 text-indigo-700 border-indigo-200",
    "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
    Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Escalated: "bg-red-50 text-red-700 border-red-200",
    Reopened: "bg-amber-50 text-amber-700 border-amber-200",
    Rejected: "bg-rose-50 text-rose-700 border-rose-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
      }`}
    >
      {status}
    </span>
  );
}
