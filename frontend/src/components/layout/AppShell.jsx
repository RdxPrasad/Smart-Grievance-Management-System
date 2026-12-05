import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  FileText,
  PlusCircle,
  Settings,
  Inbox,
  Users,
  Building2,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ChevronUp,
  Menu,
  X,
} from "lucide-react";

const NAV_BY_ROLE = {
  student: [
    {
      group: "Workspace",
      items: [
        { label: "Dashboard", path: "/student", exact: true, icon: LayoutDashboard },
        { label: "My Grievances", path: "/student/grievances", icon: FileText },
        { label: "New Grievance", path: "/student/new", exact: true, icon: PlusCircle },
      ],
    },
  ],
  staff: [
    {
      group: "Department",
      items: [
        { label: "Dashboard", path: "/staff", exact: true, icon: LayoutDashboard },
        { label: "Department Queue", path: "/staff/queue", icon: Inbox },
      ],
    },
  ],
  admin: [
    {
      group: "Overview",
      items: [
        { label: "Dashboard", path: "/admin", exact: true, icon: LayoutDashboard },
      ],
    },
    {
      group: "Management",
      items: [
        { label: "Users & Roles", path: "/admin?tab=users", icon: Users },
        { label: "Departments & Categories", path: "/admin?tab=depts", icon: Building2 },
        { label: "Policy Library", path: "/admin?tab=policies", icon: BookOpen },
      ],
    },
  ],
};

export default function AppShell({ children, breadcrumb = "Dashboard" }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = (user.role || "student").toLowerCase();
  const navGroups = NAV_BY_ROLE[role] || NAV_BY_ROLE.student;

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  const initials = (user.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();
    navigate("/login", { replace: true });
  };

  const checkActive = (item) => {
    const fullPath = location.pathname + location.search;
    if (item.path.includes("?")) {
      return fullPath === item.path;
    }
    if (item.exact) {
      return location.pathname === item.path;
    }
    return location.pathname === item.path || location.pathname.startsWith(item.path + "/");
  };

  return (
    <div className="h-screen overflow-hidden flex bg-graph-paper relative">
      {/* Soft accent radial glow */}
      <div
        className="pointer-events-none fixed -top-40 right-0 w-[520px] h-[520px] rounded-full opacity-20 blur-3xl z-0"
        style={{ background: "radial-gradient(circle, var(--accent), transparent 70%)" }}
      />

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Fixed-height Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 h-screen bg-[var(--bg-surface)] border-r border-[var(--border-default)] flex flex-col shrink-0 transition-all duration-200 lg:static ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "lg:w-[72px]" : "w-64"}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border-default)] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck size={20} />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-bold text-[var(--text-primary)] leading-tight truncate">
                  ResolveRAG
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] truncate">
                  {role} portal
                </p>
              </div>
            )}
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {navGroups.map((group) => (
            <div key={group.group}>
              {!collapsed && (
                <p className="px-3 mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] truncate">
                  {group.group}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = checkActive(item);

                  return (
                    <button
                      key={item.label}
                      onClick={() => navigate(item.path)}
                      title={collapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                        isActive
                          ? "bg-[var(--accent-tint)] text-[var(--accent)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <Icon size={18} className="shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Pinned Bottom User Chip */}
        <div className="p-3 border-t border-[var(--border-default)] relative shrink-0 bg-[var(--bg-surface)]">
          {menuOpen && (
            <div className="absolute bottom-16 left-3 right-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl shadow-lg p-1.5 z-50 space-y-1">
              <button
                type="button"
                disabled
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-muted)] rounded-lg opacity-60 cursor-not-allowed"
              >
                <Settings size={15} />
                <span>Account Settings</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium cursor-pointer"
              >
                <LogOut size={15} />
                <span>Log out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--bg-subtle)] transition cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-[var(--accent-tint)] text-[var(--accent)] font-semibold text-xs flex items-center justify-center shrink-0 border border-[var(--accent-border)]">
              {initials}
            </div>
            {!collapsed && (
              <>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {user.name || "User"}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {user.email || ""}
                  </p>
                </div>
                <ChevronUp
                  size={16}
                  className={`text-[var(--text-muted)] shrink-0 transition-transform ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Scroll Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative z-10">
        <header className="h-16 bg-[var(--bg-surface)]/85 backdrop-blur-sm border-b border-[var(--border-default)] px-4 sm:px-6 flex items-center gap-3 sticky top-0 z-20 shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] lg:hidden cursor-pointer"
            aria-label="Open sidebar"
          >
            <Menu size={18} />
          </button>
          <button
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden lg:inline-flex p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition cursor-pointer"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
          <div className="h-5 w-px bg-[var(--border-default)]" />
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="font-mono text-xs text-[var(--text-muted)] uppercase shrink-0">
              {role}
            </span>
            <span className="text-[var(--text-muted)] shrink-0">/</span>
            <span className="font-medium text-[var(--text-primary)] truncate">{breadcrumb}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
