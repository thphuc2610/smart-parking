import { Navigate, Route, Routes } from "react-router-dom";
import { APP_ROUTES } from "../../shared/constants/api";
import { useAuth } from "../providers/AuthContext";
import Login from "../../features/auth/pages/Login";
import AdminDashboard from "../../features/admin/pages/AdminDashboard";
import StaffDashboard from "../../features/staff/pages/StaffDashboard";
import ProtectedRoute from "./ProtectedRoute";

const RedirectToDashboard = () => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return null;
  }

  return (
    <Navigate
      to={
        isAuthenticated
          ? user?.role === "admin"
            ? APP_ROUTES.adminDashboard
            : APP_ROUTES.staffDashboard
          : APP_ROUTES.login
      }
      replace
    />
  );
};

const AppRoutes = () => (
  <Routes>
    <Route path={APP_ROUTES.login} element={<Login />} />
    <Route
      path={APP_ROUTES.staffDashboard}
      element={
        <ProtectedRoute allowedRole={["staff", "admin"]}>
          <StaffDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path={APP_ROUTES.adminDashboard}
      element={
        <ProtectedRoute allowedRole="admin">
          <AdminDashboard />
        </ProtectedRoute>
      }
    />
    <Route path={APP_ROUTES.root} element={<RedirectToDashboard />} />
    <Route path={APP_ROUTES.wildcard} element={<RedirectToDashboard />} />
  </Routes>
);

export default AppRoutes;
