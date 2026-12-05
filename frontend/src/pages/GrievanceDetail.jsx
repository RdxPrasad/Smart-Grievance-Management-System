import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import { notifyToast } from "../components/ui/Toast";
import Card from "../components/ui/Card";
import { PriorityBadge, StatusBadge } from "../components/ui/Badge";
import SectionHeader from "../components/ui/SectionHeader";
import Skeleton from "../components/ui/Skeleton";
import { ArrowLeft, Clock } from "lucide-react";

export default function GrievanceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [grievance, setGrievance] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const [gRes, uRes] = await Promise.all([
          api.get(`/grievances/${id}`),
          api.get(`/grievance-updates/grievance/${id}`),
        ]);
        setGrievance(gRes.data);
        setUpdates(uRes.data);
      } catch {
        notifyToast("Failed to load grievance details", "error");
        navigate("/student/grievances", { replace: true });
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Card><Skeleton className="h-32 w-full" /></Card>
        <Card><Skeleton className="h-40 w-full" /></Card>
      </div>
    );
  }

  if (!grievance) return null;

  return (
    <div className="max-w-4xl space-y-6">
      <button
        type="button"
        onClick={() => navigate("/student/grievances")}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
      >
        <ArrowLeft size={16} /> Back to My Grievances
      </button>

      <SectionHeader
        eyebrow={`GRV-${grievance.id}`}
        title="Grievance Details"
        subtitle={`Submitted on ${new Date(grievance.created_at).toLocaleString()}`}
        right={
          <div className="flex items-center gap-2">
            <PriorityBadge priority={grievance.priority} />
            <StatusBadge status={grievance.status} />
          </div>
        }
      />

      <Card className="space-y-3">
        <div className="flex flex-wrap gap-4 font-mono text-xs text-[var(--text-muted)]">
          <span>Department ID: {grievance.department_id ?? "Auto"}</span>
          <span>•</span>
          <span>Category ID: {grievance.category_id ?? "Auto"}</span>
        </div>
        <p className="text-sm text-[var(--text-primary)] leading-relaxed">
          {grievance.complaint}
        </p>
      </Card>

      {/* Vertical Timeline */}
      <Card>
        <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">
          Resolution Timeline
        </h3>
        {updates.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            No status updates yet. Your grievance is in the queue.
          </p>
        ) : (
          <div className="space-y-4 border-l-2 border-[var(--accent-border)] pl-4 ml-2">
            {updates.map((u) => (
              <div key={u.id} className="relative">
                <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-[var(--accent)] border-2 border-white" />
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <StatusBadge status={u.status} />
                  <span className="font-mono text-xs text-[var(--text-muted)] flex items-center gap-1">
                    <Clock size={12} /> {new Date(u.created_at).toLocaleString()}
                  </span>
                </div>
                {u.note && (
                  <p className="text-sm text-[var(--text-secondary)]">{u.note}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
