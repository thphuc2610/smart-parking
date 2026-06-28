export const validateStaffLogin = ({ email, password }) => {
  if (!email.trim()) {
    return "Vui lòng nhập tài khoản (Email/SĐT/Tên đăng nhập)";
  }

  if (!password) {
    return "Vui lòng nhập mật khẩu";
  }

  return "";
};
