import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api";
import { notifyToast } from "../components/ui/Toast";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { PriorityBadge, StatusBadge } from "../components/ui/Badge";
import SectionHeader from "../components/ui/SectionHeader";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import { Search, FileText, PlusCircle } from "lucide-react";

const PRIORITY_RANK = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
const PAGE_SIZE = 10;

export default function MyGrievances() {
  const [searchParams] = useSearchParams();
  const initialStatus = searchParams.get("status") || "ALL";

  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAll = async () => {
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
    fetchAll();
  }, []);

  const filtered = useMemo(() => {
    const list = grievances.filter((g) => {
      const matchesSearch =
        !search.trim() ||
        g.complaint.toLowerCase().includes(search.toLowerCase()) ||
        String(g.id).includes(search.trim());
      const matchesStatus = statusFilter === "ALL" || g.status === statusFilter;
      const matchesPriority = priorityFilter === "ALL" || g.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") return new Date(a.created_at) - new Date(b.created_at);
      if (sortBy === "priority") return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }, [grievances, search, statusFilter, priorityFilter, sortBy]);

  const visibleItems = filtered.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="My Grievances"
        title={`All Grievances (${filtered.length})`}
        subtitle="Search, filter, and inspect the timeline of your submitted grievances."
        right={
          <Button onClick={() => navigate("/student/new")}>
            <PlusCircle size={16} />
            New Grievance
          </Button>
        }
      />

      {/* Search & Filters */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="sm:col-span-2">
            <Input
              icon={Search}
              placeholder="Search by ID or complaint..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 border border-[var(--border-default)] rounded-lg text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="ALL">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2.5 border border-[var(--border-default)] rounded-lg text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="ALL">All Priorities</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2.5 border border-[var(--border-default)] rounded-lg text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priority">Highest Priority</option>
          </select>
        </div>
      </Card>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          <Card padding="p-5"><Skeleton className="h-16 w-full" /></Card>
          <Card padding="p-5"><Skeleton className="h-16 w-full" /></Card>
          <Card padding="p-5"><Skeleton className="h-16 w-full" /></Card>
        </div>
      ) : grievances.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No grievances filed yet"
          description="You haven't submitted any grievances. File your first one now."
          action={
            <Button onClick={() => navigate("/student/new")}>
              <PlusCircle size={16} />
              File a New Grievance
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No results for these filters"
          description="Try clearing your search or changing the status/priority filters."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
                setPriorityFilter("ALL");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {visibleItems.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => navigate(`/student/grievances/${g.id}`)}
              className="w-full text-left bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-default)] p-5 shadow-xs hover:border-[var(--accent-border)] transition cursor-pointer block"
            >
              <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                  <span>GRV-{g.id}</span>
                  <span>•</span>
                  <span>Dept #{g.department_id ?? "Auto"}</span>
                  <span>•</span>
                  <span>Cat #{g.category_id ?? "Auto"}</span>
                  <span>•</span>
                  <span>Created {new Date(g.created_at).toLocaleDateString()}</span>
                </div>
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

          {visibleCount < filtered.length && (
            <div className="pt-2 text-center">
              <Button
                variant="secondary"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              >
                Load more ({filtered.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
