import { Navigate } from "react-router-dom";
import { APP_ROUTES } from "../../shared/constants/api";
import { useAuth } from "../providers/AuthContext";

const ProtectedRoute = ({ children, allowedRole = ["staff"] }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to={APP_ROUTES.login} replace />;
  }

  const roles = Array.isArray(allowedRole) ? allowedRole : [allowedRole];

  if (roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to={APP_ROUTES.login} replace />;
  }

  return children;
};

export default ProtectedRoute;
