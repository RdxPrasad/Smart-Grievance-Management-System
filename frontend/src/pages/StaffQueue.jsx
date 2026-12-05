import { useState, useEffect, useMemo } from "react";
import api from "../api";
import { notifyToast } from "../components/ui/Toast";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { PriorityBadge, StatusBadge } from "../components/ui/Badge";
import SectionHeader from "../components/ui/SectionHeader";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import {
  Sparkles,
  BookOpen,
  Send,
  Search,
  Inbox,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function StaffQueue() {
  const [grievances, setGrievances] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [suggestions, setSuggestions] = useState({});
  const [expandedRag, setExpandedRag] = useState({});
  const [loadingRag, setLoadingRag] = useState(null);
  const [notes, setNotes] = useState({});
  const [statuses, setStatuses] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchGrievances = async () => {
    setLoadingList(true);
    try {
      const res = await api.get("/grievances/");
      setGrievances(res.data);
    } catch {
      notifyToast("Failed to load department grievances", "error");
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchGrievances();
  }, []);

  const filteredGrievances = useMemo(() => {
    return grievances.filter((g) => {
      const matchesSearch =
        !search.trim() ||
        g.complaint.toLowerCase().includes(search.toLowerCase()) ||
        String(g.id).includes(search.trim());
      const matchesPriority = priorityFilter === "ALL" || g.priority === priorityFilter;
      const matchesStatus = statusFilter === "ALL" || g.status === statusFilter;
      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [grievances, search, priorityFilter, statusFilter]);

  const handleSuggestResolution = async (grievanceId) => {
    if (loadingRag === grievanceId) return;
    setLoadingRag(grievanceId);
    try {
      const res = await api.post(`/ai/suggest-resolution/${grievanceId}`);
      setSuggestions((prev) => ({ ...prev, [grievanceId]: res.data }));
      setExpandedRag((prev) => ({ ...prev, [grievanceId]: true }));
    } catch (err) {
      notifyToast(
        err.response?.data?.detail || "Could not generate RAG suggestion. Check policy library.",
        "error"
      );
    } finally {
      setLoadingRag(null);
    }
  };

  const handleUpdateStatus = async (grievanceId, currentStatus) => {
    if (updatingId === grievanceId) return;
    setUpdatingId(grievanceId);
    const newStatus = statuses[grievanceId] || currentStatus;
    const note = notes[grievanceId] || "";

    try {
      await api.post("/grievance-updates/", {
        grievance_id: grievanceId,
        status: newStatus,
        note: note || null,
      });
      notifyToast(`Grievance #${grievanceId} updated to "${newStatus}"`, "success");
      setNotes((prev) => ({ ...prev, [grievanceId]: "" }));
      fetchGrievances();
    } catch (err) {
      notifyToast(err.response?.data?.detail || "Failed to update grievance.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Department Queue"
        title={`Assigned Grievances (${filteredGrievances.length})`}
        subtitle={`Department ID: ${user.department_id ?? "Unassigned"} • Use RAG to draft policy-grounded resolutions.`}
      />

      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <Input
              icon={Search}
              placeholder="Search by complaint text or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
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
        </div>
      </Card>

      {loadingList ? (
        <div className="space-y-4">
          <Card><Skeleton className="h-28 w-full" /></Card>
          <Card><Skeleton className="h-28 w-full" /></Card>
        </div>
      ) : filteredGrievances.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No matching grievances"
          description="There are no grievances in your department queue matching your current filters."
        />
      ) : (
        <div className="space-y-4">
          {filteredGrievances.map((g) => {
            const rag = suggestions[g.id];
            const isRagOpen = expandedRag[g.id];

            return (
              <Card key={g.id} className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                    <span>GRV-{g.id}</span>
                    <span>•</span>
                    <span>Student #{g.submitted_by}</span>
                    <span>•</span>
                    <span>Dept #{g.department_id ?? "N/A"}</span>
                    <span>•</span>
                    <span>{new Date(g.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={g.priority} />
                    <StatusBadge status={g.status} />
                  </div>
                </div>

                <p className="text-sm font-medium text-[var(--text-primary)]">{g.complaint}</p>

                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => handleSuggestResolution(g.id)}
                    disabled={loadingRag === g.id}
                  >
                    {loadingRag === g.id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Sparkles size={15} />
                    )}
                    {loadingRag === g.id
                      ? "Searching Policies..."
                      : "AI Suggest Resolution (RAG)"}
                  </Button>

                  {rag && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRag((prev) => ({ ...prev, [g.id]: !prev[g.id] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      {isRagOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      {isRagOpen ? "Hide Draft" : "Show Draft"}
                    </button>
                  )}
                </div>

                {rag && isRagOpen && (
                  <div className="bg-[var(--accent-tint)] border border-[var(--accent-border)] rounded-xl p-4 text-sm space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--accent)] flex items-center gap-1.5">
                        <BookOpen size={16} /> Policy-Grounded Recommendation
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setNotes((prev) => ({ ...prev, [g.id]: rag.recommended_action }))
                        }
                      >
                        Copy to Note
                      </Button>
                    </div>
                    <p className="text-[var(--text-primary)] whitespace-pre-line text-sm">
                      {rag.recommended_action}
                    </p>
                    {rag.relevant_policy_citations?.length > 0 && (
                      <p className="text-xs text-[var(--text-secondary)]">
                        <strong>Citations:</strong> {rag.relevant_policy_citations.join(", ")}
                      </p>
                    )}
                  </div>
                )}

                <div className="pt-3 border-t border-[var(--border-default)] flex flex-col sm:flex-row gap-3">
                  <select
                    value={statuses[g.id] || g.status}
                    onChange={(e) =>
                      setStatuses((prev) => ({ ...prev, [g.id]: e.target.value }))
                    }
                    className="px-3 py-2 border border-[var(--border-default)] rounded-lg text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  <input
                    type="text"
                    value={notes[g.id] || ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [g.id]: e.target.value }))
                    }
                    placeholder="Add a resolution note for the student..."
                    className="flex-1 px-3 py-2 border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />

                  <Button
                    type="button"
                    onClick={() => handleUpdateStatus(g.id, g.status)}
                    disabled={updatingId === g.id}
                  >
                    {updatingId === g.id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Send size={14} />
                    )}
                    {updatingId === g.id ? "Updating..." : "Update"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
