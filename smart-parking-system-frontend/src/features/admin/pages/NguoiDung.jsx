import React, { useState, useEffect } from "react";
import { Section, PagedTable, HeaderCell, DataCell, EmptyTableState } from "../../../shared/components/TableParts";
import Pagination from "../../../shared/components/Pagination";
import { FiEye, FiEyeOff, FiEdit, FiTrash2 } from "react-icons/fi";
import { adminService } from "../../../infrastructure/api";

const NguoiDung = ({ users = [], loading }) => {
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const [dbUsers, setDbUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const fetchUsers = async () => {
    try {
      setIsLoadingUsers(true);
      const res = await adminService.getUsers();
      if (res.data && res.data.data) {
        setDbUsers(res.data.data);
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách người dùng:", err);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const [showForm, setShowForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const initialForm = { name: "", username: "", email: "", phone: "", password: "", role: "staff", status: "active" };

  const [form, setForm] = useState(initialForm);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleEdit = (user) => {
    setForm({
      _id: user._id,
      name: user.name || "",
      username: user.username || "",
      email: user.email || "",
      phone: user.phone || "",
      password: "", // empty for edit
      role: user.role || "staff",
      status: user.status || "active",
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa người dùng này?")) {
      try {
        await adminService.deleteUser(id);
        showToast("Đã xóa người dùng thành công.");
        fetchUsers();
      } catch (error) {
        showToast("Lỗi khi xóa người dùng: " + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.username || !form.email || !form.phone || (!form._id && !form.password)) {
      showToast("Vui lòng điền đầy đủ các thông tin bắt buộc.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      showToast("Email không đúng định dạng.");
      return;
    }
    if (!form._id && form.password.length < 6) {
      showToast("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    try {
      setIsSaving(true);
      if (form._id) {
        await adminService.updateUser(form._id, form);
        showToast(`Đã cập nhật người dùng: ${form.name} thành công!`);
      } else {
        await adminService.createUser(form);
        showToast(`Đã tạo người dùng: ${form.name} thành công!`);
      }
      setShowForm(false);
      setForm(initialForm);
      fetchUsers();
    } catch (error) {
      const msg = error.response?.data?.message || "Có lỗi xảy ra khi lưu người dùng.";
      showToast(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // Use fetched DB users, fallback to dummy data if completely empty and no DB connection
  const data = dbUsers.length > 0 ? dbUsers : (users && users.length > 0 ? users : []);

  const [searchTerm, setSearchTerm] = useState("");

  const filtered = data.filter(u => {
    const matchesRole = filter === "all" ? true : u.role === filter;
    const term = searchTerm.toLowerCase();
    const matchesSearch = (u.name && u.name.toLowerCase().includes(term)) || 
                         (u.email && u.email.toLowerCase().includes(term)) ||
                         (u.username && u.username.toLowerCase().includes(term));
    return matchesRole && matchesSearch;
  });

  const searchStyle = {
    padding: "8px 12px",
    border: "1px solid var(--color-border)",
    borderRadius: 10,
    fontSize: 13,
    background: "#fff",
    width: "100%",
    boxSizing: "border-box",
    fontWeight: 700,
    font: "inherit"
  };

  const stats = [
    { id: "all", label: "Tổng", value: data.length, color: "var(--color-primary)" },
    { id: "admin", label: "Quản trị", value: data.filter(u => u.role === "admin").length, color: "#6366f1" },
    { id: "staff", label: "Nhân viên", value: data.filter(u => u.role === "staff").length, color: "#10b981" },
    { id: "user", label: "Khách hàng", value: data.filter(u => u.role === "user").length, color: "#f59e0b" },
  ];

  const currentData = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, color: "#1e293b", position: "relative" }}>
      {toastMessage && (
        <div style={{
          position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)",
          background: "#1e293b", color: "#fff", padding: "10px 20px", borderRadius: 8,
          fontSize: 14, fontWeight: 800, zIndex: 10000, boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
        }}>
          {toastMessage}
        </div>
      )}

      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 4px" }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>QUẢN LÝ NGƯỜI DÙNG</h2>
        <button
          onClick={() => setShowForm(true)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 20px",
            background: "var(--color-primary)",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            fontWeight: 800,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
         Thêm người dùng
        </button>
      </header>

      {showForm && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(15, 23, 42, 0.6)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, animation: "fadeIn 0.2s ease-out", backdropFilter: "blur(4px)" }}>
          <div style={{ background: "#fff", padding: 24, borderRadius: 16, width: "100%", maxWidth: 640, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "var(--color-text)" }}>Thêm người dùng mới</h3>
              <button onClick={() => { setShowForm(false); setForm(initialForm); }} style={{ background: "transparent", border: "none", fontSize: 24, lineHeight: 1, cursor: "pointer", color: "#94a3b8" }}>&times;</button>
            </div>
            <form style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
              <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                Họ tên
                <input autoFocus style={searchStyle} value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="VD: Nguyễn Văn A" />
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                Tên tài khoản
                <input style={searchStyle} value={form.username} onChange={e => setForm({...form, username: e.target.value})} placeholder="VD: nguyenvana" />
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                Email
                <input style={searchStyle} type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="VD: a@example.com" />
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                Số điện thoại
                <input style={searchStyle} value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="VD: 09..." />
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                Mật khẩu
                <div style={{ position: "relative" }}>
                  <input style={{...searchStyle, paddingRight: 40}} type={showPassword ? "text" : "password"} value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Nhập mật khẩu..." />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                Vai trò
                <select style={searchStyle} value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="admin">Quản trị viên</option>
                  <option value="staff">Nhân viên</option>
                  <option value="user">Khách hàng</option>
                </select>
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase", gridColumn: "1 / -1" }}>
                Trạng thái
                <select style={searchStyle} value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="active">Đang hoạt động</option>
                  <option value="locked">Khóa</option>
                </select>
              </label>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 12, gridColumn: "1 / -1", marginTop: 8 }}>
                <button type="button" onClick={() => { setShowForm(false); setForm(initialForm); }} style={{ flex: 1, padding: "12px", borderRadius: 10, background: "#f1f5f9", border: "none", color: "#64748b", fontWeight: 800, cursor: "pointer" }}>Hủy</button>
                <button type="button" onClick={handleSave} disabled={isSaving} style={{ flex: 1, padding: "12px", borderRadius: 10, background: isSaving ? "#94a3b8" : "var(--color-primary)", border: "none", color: "#fff", fontWeight: 800, cursor: isSaving ? "not-allowed" : "pointer" }}>
                  {isSaving ? "Đang lưu..." : "Lưu Người Dùng"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 16
      }}>
        {stats.map((stat, i) => (
          <div 
            key={i} 
            onClick={() => { setFilter(stat.id); setCurrentPage(1); }}
            style={{
              background: "#fff",
              padding: "16px",
              borderRadius: 14,
              border: "1px solid var(--color-border)",
              cursor: "pointer",
              transition: "all 0.2s",
              borderColor: filter === stat.id ? stat.color : "var(--color-border)",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", marginBottom: 6, textTransform: "uppercase" }}>{stat.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "0 4px" }}>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Tìm người dùng</label>
          <input
            placeholder="Tên, email hoặc tài khoản..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ ...searchStyle, width: 220 }}
          />
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Vai trò</label>
          <select
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setCurrentPage(1); }}
            style={{ ...searchStyle, width: 160, cursor: "pointer" }}
          >
            <option value="all">Tất cả</option>
            <option value="admin">Quản trị</option>
            <option value="staff">Nhân viên</option>
            <option value="user">Khách hàng</option>
          </select>
        </div>
      </div>

      <Section>
        <PagedTable
          pagination={
            <Pagination
              page={currentPage}
              pageSize={itemsPerPage}
              setPage={setCurrentPage}
              total={filtered.length}
            />
          }
        >
          <thead>
            <tr>
              <HeaderCell alignCenter>STT</HeaderCell>
              <HeaderCell>Họ tên</HeaderCell>
              <HeaderCell>Email</HeaderCell>
              <HeaderCell>Tên tài khoản</HeaderCell>
              <HeaderCell alignCenter>Số điện thoại</HeaderCell>
              <HeaderCell alignCenter>Vai trò</HeaderCell>
              <HeaderCell alignCenter>Trạng thái</HeaderCell>
              <HeaderCell alignCenter>Thao tác</HeaderCell>
            </tr>
          </thead>
          <tbody>
            {currentData.map((u, index) => (
              <tr key={u._id} style={{ fontWeight: 800 }}>
                <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                <DataCell primary style={{ fontWeight: 800 }}>{u.name}</DataCell>
                <DataCell>{u.email || "---"}</DataCell>
                <DataCell>{u.username || "---"}</DataCell>
                <DataCell alignCenter>{u.phone || "---"}</DataCell>
                <DataCell alignCenter>{u.role === "user" ? "KHÁCH HÀNG" : u.role.toUpperCase()}</DataCell>
                <DataCell alignCenter>
                  <span style={{
                    color: u.status === "active" ? "#166534" : "#991b1b",
                    fontSize: 12,
                    fontWeight: 800,
                  }}>
                    {u.status === "active" ? "ĐANG HOẠT ĐỘNG" : "BỊ KHÓA"}
                  </span>
                </DataCell>
                <DataCell alignCenter>
                  <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                    <button onClick={() => handleEdit(u)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-primary)" }} title="Sửa">
                      <FiEdit size={16} />
                    </button>
                    <button onClick={() => handleDelete(u._id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#dc2626" }} title="Xóa">
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </DataCell>
              </tr>
            ))}
            {currentData.length === 0 && (
              <tr>
                <td colSpan="8" style={{ padding: 0 }}>
                  <EmptyTableState>Không tìm thấy người dùng nào.</EmptyTableState>
                </td>
              </tr>
            )}
          </tbody>
        </PagedTable>
      </Section>
    </div>
  );
};

export default NguoiDung;
