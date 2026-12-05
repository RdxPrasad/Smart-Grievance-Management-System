import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { notifyToast } from "../components/ui/Toast";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { PriorityBadge } from "../components/ui/Badge";
import SectionHeader from "../components/ui/SectionHeader";
import { Sparkles, Send, Loader2 } from "lucide-react";

export default function NewGrievance() {
  const [complaint, setComplaint] = useState("");
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedCat, setSelectedCat] = useState("");
  const [aiPreview, setAiPreview] = useState(null);
  const [classifying, setClassifying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [deptRes, catRes] = await Promise.all([
          api.get("/departments/"),
          api.get("/categories/"),
        ]);
        setDepartments(deptRes.data);
        setCategories(catRes.data);
      } catch {
        notifyToast("Failed to load departments and categories", "error");
      }
    };
    loadOptions();
  }, []);

  // Warn before leaving if textarea has unsaved text
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (complaint.trim().length > 0 && !submitting) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [complaint, submitting]);

  const handleAIClassify = async () => {
    if (complaint.trim().length < 10) {
      notifyToast("Please enter at least 10 characters for AI classification.", "error");
      return;
    }
    setClassifying(true);
    try {
      const res = await api.post("/ai/classify", { complaint_text: complaint });
      setAiPreview(res.data);
      if (res.data.department_id) setSelectedDept(String(res.data.department_id));
      if (res.data.category_id) setSelectedCat(String(res.data.category_id));
    } catch (err) {
      notifyToast(err.response?.data?.detail || "AI classification failed.", "error");
    } finally {
      setClassifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (complaint.trim().length < 10) {
      notifyToast("Please describe your issue in at least 10 characters.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/grievances/", {
        complaint,
        priority: aiPreview?.priority || null,
        department_id: selectedDept ? Number(selectedDept) : null,
        category_id: selectedCat ? Number(selectedCat) : null,
      });
      notifyToast("Grievance submitted successfully!", "success");
      navigate(`/student/grievances/${res.data.id}`, { replace: true });
    } catch (err) {
      notifyToast(err.response?.data?.detail || "Failed to submit grievance.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <SectionHeader
        eyebrow="New Grievance"
        title="File a Grievance"
        subtitle="Describe your issue in plain English. Use AI Auto-Classify to route it or override manually."
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-sm font-medium text-[var(--text-primary)]">
                Complaint Description
              </label>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {complaint.length} chars
              </span>
            </div>
            <textarea
              rows={5}
              required
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="Describe your issue in detail (e.g., 'The water cooler in Hostel Block B is leaking and dispensing warm water')..."
              className="w-full p-3.5 border border-[var(--border-default)] rounded-xl text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="soft"
              onClick={handleAIClassify}
              disabled={classifying || submitting}
            >
              {classifying ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {classifying ? "Analyzing..." : "AI Auto-Classify"}
            </Button>
          </div>

          {aiPreview && (
            <div className="bg-[var(--accent-tint)] border border-[var(--accent-border)] rounded-xl p-4 text-sm space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--accent)] flex items-center gap-1.5">
                  <Sparkles size={16} /> AI Classification Preview
                </span>
                <span className="font-mono text-xs text-[var(--accent)]">
                  {Math.round((aiPreview.confidence_score || 0) * 100)}% confidence
                </span>
              </div>
              <p className="font-medium text-[var(--text-primary)]">{aiPreview.suggested_title}</p>
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>AI Priority (read-only):</span>
                <PriorityBadge priority={aiPreview.priority} />
              </div>
              <p className="text-xs text-[var(--text-muted)]">{aiPreview.reasoning}</p>
            </div>
          )}

          {/* Department & Category Override Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-[var(--text-primary)]">
                  Department
                </label>
                {aiPreview?.department_id &&
                  String(aiPreview.department_id) === selectedDept && (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent)] border border-[var(--accent-border)]">
                      AI suggested
                    </span>
                  )}
              </div>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-3 py-2.5 border border-[var(--border-default)] rounded-lg text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <option value="">Auto-detect on submit</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-[var(--text-primary)]">
                  Category
                </label>
                {aiPreview?.category_id &&
                  String(aiPreview.category_id) === selectedCat && (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent)] border border-[var(--accent-border)]">
                      AI suggested
                    </span>
                  )}
              </div>
              <select
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="w-full px-3 py-2.5 border border-[var(--border-default)] rounded-lg text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <option value="">Auto-detect on submit</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/student")}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {submitting ? "Submitting..." : "Submit Grievance"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
