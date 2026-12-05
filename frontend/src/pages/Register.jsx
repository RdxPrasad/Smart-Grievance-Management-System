import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { notifyToast } from "../components/ui/Toast";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { ShieldCheck, User, Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
        role: "student",
      });
      notifyToast("Account created! Please sign in.", "success");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-graph-paper relative flex items-center justify-center p-4 sm:p-8 overflow-hidden">
      <div
        className="pointer-events-none fixed -top-32 -right-32 w-[480px] h-[480px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--accent), transparent 70%)" }}
      />

      <div className="w-full max-w-md relative z-10 space-y-5">
        <div className="flex flex-col items-center text-center">
          <div className="w-11 h-11 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center shadow-sm mb-3">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Create Student Account
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Join ResolveRAG to submit and track campus grievances
          </p>
        </div>

        <Card>
          <div className="grid grid-cols-2 p-1 bg-[var(--bg-subtle)] rounded-xl mb-6">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="py-2 text-sm font-medium rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              className="py-2 text-sm font-semibold rounded-lg bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-4 border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              required
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Rahul Kumar"
            />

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
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
