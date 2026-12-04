import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import { ShieldCheck, Mail, Lock } from "lucide-react";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault(); // Prevents browser from refreshing the page
        setError("");
        setLoading(true);

        try {
            // 1. Send email & password to FastAPI
            const res = await api.post("/auth/login", { email, password });
            const token = res.data.access_token;

            // 2. Save JWT token in browser storage
            localStorage.setItem("token", token);

            // 3. Ask FastAPI who this user is (gets role: student, staff, or admin)
            const userRes = await api.get("/users/me");
            const user = userRes.data;
            localStorage.setItem("user", JSON.stringify(user));

            // 4. Redirect based on role
            if (user.role === "admin") navigate("/admin");
            else if (user.role === "staff") navigate("/staff");
            else navigate("/student");
        } catch (err) {
            setError(err.response?.data?.detail || "Invalid email or password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
                <div className="flex flex-col items-center mb-6">
                    <div className="bg-blue-600 p-3 rounded-xl text-white mb-3">
                        <ShieldCheck size={32} />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">ResolveRAG</h1>
                    <p className="text-sm text-slate-500">Sign in to your institutional account</p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="rahul@college.edu"
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <p className="text-center text-sm text-slate-600 mt-6">
                    New student?{" "}
                    <Link to="/register" className="text-blue-600 font-medium hover:underline">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}