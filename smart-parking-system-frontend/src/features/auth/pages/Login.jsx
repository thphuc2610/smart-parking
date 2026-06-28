import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthErrorBanner, AuthField, DemoCredentials } from "../components";
import { APP_ROUTES } from "../../../shared/constants/api";
import { useAuth } from "../../../app/providers/AuthContext";
import { validateStaffLogin } from "../validators/authValidators";

const Login = () => {
  const navigate = useNavigate();
  const { login, logout } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateStaffLogin(formData);

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const data = await login(formData.email, formData.password);
      const currentUser = data.user;

      if (data.success && ["staff", "admin"].includes(currentUser?.role)) {
        navigate(
          currentUser?.role === "admin"
            ? APP_ROUTES.adminDashboard
            : APP_ROUTES.staffDashboard,
        );
        return;
      }

      logout();
      setError("Tài khoản này không có quyền truy cập hệ thống.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Đã xảy ra lỗi khi đăng nhập",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        overflow: "hidden",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          maxWidth: 450,
          padding: "50px 40px",
          borderRadius: 16,
          background: "#ffffff",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
        }}
      >
        <div style={{ marginBottom: 40, textAlign: "center" }}>
          <div style={{ display: "block", marginBottom: 20, fontSize: 48 }}>
            P
          </div>
          <h1
            style={{
              margin: "0 0 8px",
              color: "#1f2937",
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            Parking Console
          </h1>
          <p
            style={{
              margin: 0,
              color: "#6b7280",
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: 1,
              textTransform: "uppercase",
            }}
          >
            Đăng nhập hệ thống
          </p>
        </div>

        <AuthErrorBanner message={error} />

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <AuthField
            autoComplete="username"
            disabled={loading}
            icon="@"
            id="email"
            label="Tài khoản"
            name="email"
            onChange={handleChange}
            placeholder="Nhập tài khoản"
            type="text"
            value={formData.email}
          />

          <AuthField
            autoComplete="current-password"
            disabled={loading}
            icon="*"
            id="password"
            label="Mật khẩu"
            name="password"
            onChange={handleChange}
            onTogglePassword={() => setShowPassword(!showPassword)}
            placeholder="Nhập mật khẩu"
            showPassword={showPassword}
            type="password"
            value={formData.password}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "12px 20px",
              border: 0,
              borderRadius: 8,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "#ffffff",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: 0.5,
              opacity: loading ? 0.7 : 1,
              textTransform: "uppercase",
            }}
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <DemoCredentials />
      </div>
    </div>
  );
};

export default Login;
