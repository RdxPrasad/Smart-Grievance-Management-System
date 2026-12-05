import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { notifyToast } from "../components/ui/Toast";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { PriorityBadge, StatusBadge } from "../components/ui/Badge";
import SectionHeader from "../components/ui/SectionHeader";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import { PlusCircle, FileText, ArrowRight, Clock, CheckCircle2, FolderOpen } from "lucide-react";

export default function StudentDashboard() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const fetchGrievances = async () => {
      setLoading(true);
      try {
        const res = await api.get("/grievances/");
        setGrievances(res.data);
      } catch {
        notifyToast("Failed to load grievances", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchGrievances();
  }, []);

  const totalCount = grievances.length;
  const openCount = grievances.filter((g) => g.status === "Open").length;
  const inProgressCount = grievances.filter((g) => g.status === "In Progress").length;
  const resolvedCount = grievances.filter((g) => g.status === "Resolved").length;

  const recentGrievances = grievances.slice(0, 5);

  const statCards = [
    { label: "Total", count: totalCount, filter: "", icon: FileText },
    { label: "Open", count: openCount, filter: "Open", icon: FolderOpen },
    { label: "In Progress", count: inProgressCount, filter: "In Progress", icon: Clock },
    { label: "Resolved", count: resolvedCount, filter: "Resolved", icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Student Portal"
        title={`Welcome back, ${user.name || "Student"}`}
        subtitle="Overview of your submitted grievances and quick actions."
      />

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() =>
                navigate(
                  stat.filter
                    ? `/student/grievances?status=${encodeURIComponent(stat.filter)}`
                    : "/student/grievances"
                )
              }
              className="text-left bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-default)] p-5 shadow-xs hover:border-[var(--accent-border)] hover:bg-[var(--accent-tint)]/30 transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs uppercase text-[var(--text-muted)]">
                  {stat.label}
                </span>
                <Icon size={16} className="text-[var(--accent)]" />
              </div>
              <p className="text-2xl font-bold text-[var(--text-primary)]">
                {loading ? "—" : stat.count}
              </p>
            </button>
          );
        })}
      </div>

      {/* Quick Actions Card */}
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Quick Actions</h3>
          <p className="text-sm text-[var(--text-muted)]">
            Need to report a campus issue? Our AI will help route it automatically.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Button onClick={() => navigate("/student/new")}>
            <PlusCircle size={16} />
            File a New Grievance
          </Button>
          <Button variant="secondary" onClick={() => navigate("/student/grievances")}>
            View All Grievances
          </Button>
        </div>
      </Card>

      {/* Recent Grievances */}
      <div>
        <SectionHeader
          eyebrow="Activity"
          title="Recent Grievances"
          right={
            grievances.length > 0 && (
              <button
                type="button"
                onClick={() => navigate("/student/grievances")}
                className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                View all <ArrowRight size={15} />
              </button>
            )
          }
        />

        {loading ? (
          <div className="space-y-3">
            <Card padding="p-4"><Skeleton className="h-14 w-full" /></Card>
            <Card padding="p-4"><Skeleton className="h-14 w-full" /></Card>
          </div>
        ) : recentGrievances.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No grievances yet"
            description="You haven't filed any grievances yet. Click below to submit your first one."
            action={
              <Button onClick={() => navigate("/student/new")}>
                <PlusCircle size={16} />
                File a New Grievance
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {recentGrievances.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => navigate(`/student/grievances/${g.id}`)}
                className="w-full text-left bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-default)] p-4 sm:p-5 shadow-xs hover:border-[var(--accent-border)] transition cursor-pointer block"
              >
                <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    GRV-{g.id} • {new Date(g.created_at).toLocaleDateString()} • Dept #{g.department_id ?? "Auto"}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={g.priority} />
                    <StatusBadge status={g.status} />
                  </div>
                </div>
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                  {g.complaint}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
