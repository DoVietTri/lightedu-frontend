import { Navigate, Outlet } from "react-router";
import { useAuth, type Role } from "./auth-context";

export function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="p-6">Đang tải...</p>;

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
}
