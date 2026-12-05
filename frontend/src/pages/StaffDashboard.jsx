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
import { Inbox, AlertTriangle, Clock, CheckCircle2, ArrowRight } from "lucide-react";

export default function StaffDashboard() {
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
        notifyToast("Failed to load department overview", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchGrievances();
  }, []);

  const totalCount = grievances.length;
  const openCount = grievances.filter((g) => g.status === "Open").length;
  const urgentCount = grievances.filter(
    (g) => (g.priority === "Urgent" || g.priority === "High") && g.status !== "Resolved"
  ).length;
  const resolvedCount = grievances.filter((g) => g.status === "Resolved").length;

  const recentQueue = grievances.slice(0, 5);

  const stats = [
    { label: "Total Assigned", count: totalCount, icon: Inbox },
    { label: "Open", count: openCount, icon: Clock },
    { label: "Urgent / High", count: urgentCount, icon: AlertTriangle },
    { label: "Resolved", count: resolvedCount, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Staff Portal"
        title={`Department Overview — ${user.name || "Staff"}`}
        subtitle={`Department ID: ${user.department_id ?? "Unassigned"}`}
        right={
          <Button onClick={() => navigate("/staff/queue")}>
            Open Department Queue <ArrowRight size={16} />
          </Button>
        }
      />

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} padding="p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs uppercase text-[var(--text-muted)]">
                  {s.label}
                </span>
                <Icon size={16} className="text-[var(--accent)]" />
              </div>
              <p className="text-2xl font-bold text-[var(--text-primary)]">
                {loading ? "—" : s.count}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Recent in Queue */}
      <div>
        <SectionHeader
          eyebrow="Recent"
          title="Latest in Department Queue"
          right={
            grievances.length > 0 && (
              <button
                type="button"
                onClick={() => navigate("/staff/queue")}
                className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Manage all <ArrowRight size={15} />
              </button>
            )
          }
        />

        {loading ? (
          <div className="space-y-3">
            <Card padding="p-4"><Skeleton className="h-14 w-full" /></Card>
            <Card padding="p-4"><Skeleton className="h-14 w-full" /></Card>
          </div>
        ) : recentQueue.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Department queue is empty"
            description="No grievances are currently assigned to your department."
          />
        ) : (
          <div className="space-y-3">
            {recentQueue.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => navigate("/staff/queue")}
                className="w-full text-left bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-default)] p-4 sm:p-5 shadow-xs hover:border-[var(--accent-border)] transition cursor-pointer block"
              >
                <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    GRV-{g.id} • Student #{g.submitted_by} •{" "}
                    {new Date(g.created_at).toLocaleDateString()}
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
