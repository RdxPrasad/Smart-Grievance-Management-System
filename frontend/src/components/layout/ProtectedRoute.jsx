import { Navigate, useLocation } from "react-router-dom";
import { isTokenExpired } from "../../api";

export default function ProtectedRoute({ children, allowedRoles }) {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token || isTokenExpired(token)) {
    sessionStorage.setItem("returnTo", location.pathname + location.search);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect authenticated user to their own role's dashboard
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    if (user.role === "staff") return <Navigate to="/staff" replace />;
    return <Navigate to="/student" replace />;
  }

  return children;
}
