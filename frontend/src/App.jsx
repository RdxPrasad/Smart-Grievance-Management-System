import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./components/ui/Toast";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import AppShell from "./components/layout/AppShell";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import MyGrievances from "./pages/MyGrievances";
import NewGrievance from "./pages/NewGrievance";
import GrievanceDetail from "./pages/GrievanceDetail";
import StaffDashboard from "./pages/StaffDashboard";
import StaffQueue from "./pages/StaffQueue";

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <AppShell breadcrumb="Dashboard">
                  <StudentDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/grievances"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <AppShell breadcrumb="My Grievances">
                  <MyGrievances />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/grievances/:id"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <AppShell breadcrumb="Grievance Detail">
                  <GrievanceDetail />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/new"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <AppShell breadcrumb="New Grievance">
                  <NewGrievance />
                </AppShell>
              </ProtectedRoute>
            }
          />

          {/* Staff Routes */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={["staff"]}>
                <AppShell breadcrumb="Dashboard">
                  <StaffDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/queue"
            element={
              <ProtectedRoute allowedRoles={["staff"]}>
                <AppShell breadcrumb="Department Queue">
                  <StaffQueue />
                </AppShell>
              </ProtectedRoute>
            }
          />

          {/* Admin Route */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AppShell breadcrumb="Overview">
                  <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-default)] p-8 text-center">
                    <p className="font-mono text-xs text-[var(--accent)] uppercase mb-1">
                      § Coming in Phase 3
                    </p>
                    <h2 className="text-xl font-bold text-[var(--text-primary)]">
                      Admin Dashboard
                    </h2>
                    <p className="text-sm text-[var(--text-muted)] mt-1">
                      Users, Departments, Categories & RAG Policy Library management.
                    </p>
                  </div>
                </AppShell>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
