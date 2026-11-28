import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

// Solo ordena la navegación: el control real de permisos lo hace el backend.
export default function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.rol)) return <Navigate to="/" replace />;
  return <Outlet />;
}
