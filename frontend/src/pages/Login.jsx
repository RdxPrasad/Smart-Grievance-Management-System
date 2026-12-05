import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { notifyToast } from "../components/ui/Toast";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  BookOpen,
  Clock,
  GraduationCap,
  Briefcase,
  Shield,
} from "lucide-react";

const DEMO_PROFILES = [
  {
    role: "Student",
    email: "student_test@institution.edu",
    password: "StudentPass123!",
    icon: GraduationCap,
  },
  {
    role: "Staff",
    email: "staff_cs_test@institution.edu",
    password: "StaffPass123!",
    icon: Briefcase,
  },
  {
    role: "Admin",
    email: "admin_test@institution.edu",
    password: "AdminPass123!",
    icon: Shield,
  },
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.access_token);

      const userRes = await api.get("/users/me");
      const user = userRes.data;
      localStorage.setItem("user", JSON.stringify(user));

      notifyToast(`Welcome back, ${user.name}!`, "success");

      const returnTo = sessionStorage.getItem("returnTo");
      if (returnTo) {
        sessionStorage.removeItem("returnTo");
        navigate(returnTo, { replace: true });
        return;
      }

      if (user.role === "admin") navigate("/admin", { replace: true });
      else if (user.role === "staff") navigate("/staff", { replace: true });
      else navigate("/student", { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (profile) => {
    setEmail(profile.email);
    setPassword(profile.password);
    setError("");
  };

  return (
    <div className="min-h-screen bg-graph-paper relative flex items-center justify-center p-4 sm:p-8 overflow-hidden">
      {/* Soft radial glows */}
      <div
        className="pointer-events-none fixed -top-32 -left-32 w-[480px] h-[480px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--accent), transparent 70%)" }}
      />
      <div
        className="pointer-events-none fixed -bottom-32 -right-32 w-[480px] h-[480px] rounded-full opacity-15 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--accent), transparent 70%)" }}
      />

      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-10 items-center relative z-10">
        {/* Left Brand Panel */}
        <div className="hidden lg:block space-y-6 pr-6">
          <div className="inline-flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center shadow-sm">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
                ResolveRAG
              </h1>
              <p className="font-mono text-xs text-[var(--accent)] uppercase tracking-wider">
                § Institutional Grievance AI
              </p>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-[var(--text-primary)] leading-snug tracking-tight">
            Faster, fairer campus grievance resolution grounded in policy.
          </h2>

          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-tint)] text-[var(--accent)] flex items-center justify-center shrink-0 border border-[var(--accent-border)]">
                <Sparkles size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Automatic AI Classification & Priority
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Describe an issue in plain English—AI routes it to the right department and flags urgent safety risks.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-tint)] text-[var(--accent)] flex items-center justify-center shrink-0 border border-[var(--accent-border)]">
                <BookOpen size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Policy-Grounded RAG Suggestions
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Staff receive step-by-step resolution drafts backed by institutional SOPs via pgvector search.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-tint)] text-[var(--accent)] flex items-center justify-center shrink-0 border border-[var(--accent-border)]">
                <Clock size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Transparent Audit Timeline
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Every status change and staff note is tracked in an immutable timeline for students and admins.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="w-full max-w-md mx-auto space-y-4">
          <Card>
            {/* Segmented Control */}
            <div className="grid grid-cols-2 p-1 bg-[var(--bg-subtle)] rounded-xl mb-6">
              <button
                type="button"
                className="py-2 text-sm font-semibold rounded-lg bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="py-2 text-sm font-medium rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-4 border border-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                label="Email"
                type="email"
                required
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rahul@college.edu"
              />

              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                required
                icon={Lock}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                }
              />

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </Card>

          {/* Demo Profile Card (only when VITE_DEMO_MODE=true) */}
          {isDemoMode && (
            <Card padding="p-4" className="bg-[var(--bg-surface)]/90">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] mb-2.5">
                § Select Demo Profile
              </p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_PROFILES.map((profile) => {
                  const Icon = profile.icon;
                  return (
                    <button
                      key={profile.role}
                      type="button"
                      onClick={() => fillDemo(profile)}
                      className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl border border-[var(--border-default)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-tint)] text-xs font-medium text-[var(--text-primary)] transition cursor-pointer"
                    >
                      <Icon size={16} className="text-[var(--accent)]" />
                      <span>{profile.role}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
