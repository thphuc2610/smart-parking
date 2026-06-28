import React, { useState } from "react";
import { FiCalendar, FiPlus, FiSearch, FiEdit2, FiTrash2 } from "react-icons/fi";
import {
  Section,
  PagedTable,
  HeaderCell,
  DataCell,
  EmptyTableState,
} from "../../../shared/components/TableParts";
import { formatMoney, formatDateOnly } from "../../../shared/utils";
import Pagination from "../../../shared/components/Pagination";
import { adminService } from "../../../infrastructure/api";
import Modal from "../../../shared/components/Modal";

const XeThang = ({ monthlyVehicles = [], parkingLots = [], loading, showMessage, refreshData }) => {
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchParking, setSearchParking] = useState("");
  const [searchVehicleType, setSearchVehicleType] = useState("");
  const [expiryFrom, setExpiryFrom] = useState("");
  const [expiryTo, setExpiryTo] = useState("");

  const [showAddPopup, setShowAddPopup] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [newCard, setNewCard] = useState({ 
    cardCode: "", parkingId: "", 
    customerName: "", customerPhone: "", vehicleNumber: "", vehicleType: "twoWheeler", expiredAt: "" 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popupError, setPopupError] = useState("");

  const itemsPerPage = 15;

  const searchStyle = {
    padding: "10px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    fontSize: 14,
    background: "#f8fafc",
    width: "100%",
    boxSizing: "border-box",
    fontWeight: 700,
    color: "#334155",
    outline: "none",
    boxShadow: "inset 0 1px 2px rgba(0,0,0,0.02)",
    transition: "all 0.2s ease",
  };

  const checkIsActive = (v) => {
    return !v.expiredAt || new Date(v.expiredAt).getTime() >= new Date().setHours(0,0,0,0);
  };

  const checkIsExpiringSoon = (v) => {
    if (!v.expiredAt || !checkIsActive(v)) return false;
    const daysLeft = (new Date(v.expiredAt).getTime() - new Date().setHours(0,0,0,0)) / (1000 * 60 * 60 * 24);
    return daysLeft > 0 && daysLeft <= 7;
  };

  const filtered = monthlyVehicles.filter((v) => {
    const vNumber = (
      v.vehicleNumber ||
      v.vehicleId?.vehicleNumber ||
      ""
    ).toLowerCase();
    const vUser = (v.userId?.name || "").toLowerCase();
    const vPhone = (v.userId?.phone || "").toLowerCase();
    const vCardCode = (v.cardCode || "").toLowerCase();

    const matchesSearch =
      vNumber.includes(search.toLowerCase()) ||
      vUser.includes(search.toLowerCase()) ||
      vPhone.includes(search.toLowerCase()) ||
      vCardCode.includes(search.toLowerCase());
      
    const matchesParking = !searchParking || v.parkingId?._id === searchParking;
    const matchesVehicleType =
      !searchVehicleType || v.vehicleId?.vehicleType === searchVehicleType;

    let matchesExpiry = true;
    if (v.expiredAt) {
      if (expiryFrom) matchesExpiry = matchesExpiry && new Date(v.expiredAt) >= new Date(expiryFrom);
      if (expiryTo) matchesExpiry = matchesExpiry && new Date(v.expiredAt) <= new Date(expiryTo + "T23:59:59");
    } else if (expiryFrom || expiryTo) {
      matchesExpiry = false;
    }

    let matchesFilter = true;
    const isActive = checkIsActive(v);
    if (filter === "active") matchesFilter = isActive;
    if (filter === "expired") matchesFilter = !isActive;
    if (filter === "expiring") {
      matchesFilter = checkIsExpiringSoon(v);
    }

    return (
      matchesSearch &&
      matchesParking &&
      matchesVehicleType &&
      matchesFilter &&
      matchesExpiry
    );
  });

  const currentData = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const stats = [
    {
      id: "all",
      label: "Tổng vé tháng",
      value: monthlyVehicles.length,
      color: "var(--color-primary)",
    },
    {
      id: "active",
      label: "Đang hiệu lực",
      value: monthlyVehicles.filter((v) => checkIsActive(v)).length,
      color: "var(--color-success)",
    },
    {
      id: "expired",
      label: "Đã hết hạn",
      value: monthlyVehicles.filter((v) => !checkIsActive(v)).length,
      color: "var(--color-danger)",
    },
    {
      id: "expiring",
      label: "Sắp hết hạn",
      value: monthlyVehicles.filter((v) => {
        const daysLeft =
          (new Date(v.expiredAt) - new Date()) / (1000 * 60 * 60 * 24);
        return checkIsActive(v) && daysLeft > 0 && daysLeft <= 7;
      }).length,
      color: "#f59e0b",
    },
  ];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        flex: 1,
        color: "#1e293b",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 4px",
        }}
      >
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
          QUẢN LÝ THẺ THÁNG
        </h2>
        <button
          onClick={() => {
            setPopupError("");
            setShowAddPopup(true);
          }}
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
          Đăng ký mới
        </button>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
        }}
      >
        {stats.map((stat, i) => (
          <div
            key={i}
            onClick={() => {
              setFilter(stat.id);
              setCurrentPage(1);
            }}
            style={{
              background: "#fff",
              padding: "16px",
              borderRadius: 14,
              border: "1px solid var(--color-border)",
              cursor: "pointer",
              transition: "all 0.2s",
              borderColor:
                filter === stat.id ? stat.color : "var(--color-border)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: "#64748b",
                marginBottom: 6,
                textTransform: "uppercase",
              }}
            >
              {stat.label}
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
          padding: "0 4px",
        }}
      >
        <div style={{ display: "grid", gap: 6 }}>
          <label
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: "#64748b",
              textTransform: "uppercase",
            }}
          >
            Tìm xe/khách
          </label>
          <div style={{ position: "relative" }}>
            <FiSearch
              style={{
                position: "absolute",
                left: 10,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#64748b",
              }}
            />
            <input
              placeholder="Biển số hoặc tên..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ ...searchStyle, paddingLeft: 32 }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: "#64748b",
              textTransform: "uppercase",
            }}
          >
            Bãi đỗ
          </label>
          <select
            value={searchParking}
            onChange={(e) => setSearchParking(e.target.value)}
            style={searchStyle}
          >
            <option value="">Tất cả bãi</option>
            {parkingLots.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: "#64748b",
              textTransform: "uppercase",
            }}
          >
            Loại xe
          </label>
          <select
            value={searchVehicleType}
            onChange={(e) => setSearchVehicleType(e.target.value)}
            style={searchStyle}
          >
            <option value="">Tất cả</option>
            <option value="twoWheeler">Xe máy</option>
            <option value="fourWheeler">Ô tô</option>
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: "#64748b",
              textTransform: "uppercase",
            }}
          >
            Hạn dùng từ
          </label>
          <input
            type="date"
            value={expiryFrom}
            onChange={(e) => setExpiryFrom(e.target.value)}
            style={searchStyle}
          />
        </div>
        
        <div style={{ display: "grid", gap: 6 }}>
          <label
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: "#64748b",
              textTransform: "uppercase",
            }}
          >
            Hạn dùng đến
          </label>
          <input
            type="date"
            value={expiryTo}
            onChange={(e) => setExpiryTo(e.target.value)}
            style={searchStyle}
          />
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
              <HeaderCell alignCenter>Mã thẻ</HeaderCell>
              <HeaderCell alignCenter>Biển số xe</HeaderCell>
              <HeaderCell>Họ tên</HeaderCell>
              <HeaderCell alignCenter>Số điện thoại</HeaderCell>
              <HeaderCell alignCenter>Loại xe</HeaderCell>
              <HeaderCell alignCenter>Bãi đỗ</HeaderCell>
              <HeaderCell alignCenter>Ngày hết hạn</HeaderCell>
              <HeaderCell alignCenter>Trạng thái</HeaderCell>
              <HeaderCell alignCenter>Thao tác</HeaderCell>
            </tr>
          </thead>
          <tbody>
            {currentData.map((v, index) => (
              <tr key={v._id} style={{ fontWeight: 500 }}>
                <DataCell alignCenter>
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </DataCell>
                <DataCell alignCenter primary style={{ fontWeight: 700 }}>
                  {v.cardCode || "-"}
                </DataCell>
                <DataCell alignCenter style={{ fontWeight: 700 }}>
                  {v.vehicleNumber || v.vehicleId?.vehicleNumber || "-"}
                </DataCell>
                <DataCell>{v.userId?.name || "-"}</DataCell>
                <DataCell alignCenter>{v.userId?.phone || "-"}</DataCell>
                <DataCell alignCenter>
                  {v.vehicleId?.vehicleType === "fourWheeler" ? "Ô TÔ" : v.vehicleId?.vehicleType === "bicycle" ? "XE ĐẠP" : "XE MÁY"}
                </DataCell>
                <DataCell alignCenter>{v.parkingId?.name || "-"}</DataCell>
                <DataCell alignCenter>{v.expiredAt ? formatDateOnly(v.expiredAt) : "-"}</DataCell>
                <DataCell alignCenter>
                  <span
                    style={{
                      color: !checkIsActive(v) ? "#991b1b" : checkIsExpiringSoon(v) ? "#b45309" : "#166534",
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    {!checkIsActive(v) ? "HẾT HẠN" : checkIsExpiringSoon(v) ? "SẮP HẾT HẠN" : "HIỆU LỰC"}
                  </span>
                </DataCell>
                <DataCell alignCenter>
                  <button onClick={() => {
                    setPopupError("");
                    setEditingCard({
                      _id: v._id,
                      cardCode: v.cardCode,
                      parkingId: v.parkingId?._id || v.parkingId,
                      customerName: v.userId?.name || "",
                      customerPhone: v.userId?.phone || "",
                      vehicleNumber: v.vehicleNumber || v.vehicleId?.vehicleNumber || "",
                      vehicleType: v.vehicleId?.vehicleType || "twoWheeler",
                      expiredAt: v.expiredAt ? new Date(v.expiredAt).toISOString().split('T')[0] : ""
                    });
                  }} style={{ background: "none", border: "none", cursor: "pointer", color: "#3b82f6", marginRight: 12 }} title="Sửa"><FiEdit2 size={16} /></button>
                  <button onClick={async () => {
                    if (!window.confirm("Bạn có chắc chắn muốn xóa vé tháng này?")) return;
                    try {
                      await adminService.deleteCard(v._id);
                      showMessage("success", "Xóa vé tháng thành công");
                      if (refreshData) refreshData();
                    } catch (error) {
                      showMessage("error", error.response?.data?.message || "Lỗi khi xóa");
                    }
                  }} style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444" }} title="Xóa"><FiTrash2 size={16} /></button>
                </DataCell>
              </tr>
            ))}
            {currentData.length === 0 && (
              <tr>
                <td colSpan="10" style={{ padding: 0 }}>
                  <EmptyTableState>
                    Không tìm thấy vé tháng nào phù hợp.
                  </EmptyTableState>
                </td>
              </tr>
            )}
          </tbody>
        </PagedTable>
      </Section>
      
      <Modal isOpen={showAddPopup} title="Đăng ký Vé Tháng" error={popupError}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Mã thẻ</label>
                <input 
                  value={newCard.cardCode}
                  onChange={(e) => setNewCard({...newCard, cardCode: e.target.value})}
                  placeholder="Nhập mã thẻ..." 
                  style={{...searchStyle, fontWeight: 500}} 
                />
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Bãi đỗ</label>
                <select 
                  value={newCard.parkingId}
                  onChange={(e) => setNewCard({...newCard, parkingId: e.target.value})}
                  style={{...searchStyle, fontWeight: 500}}
                >
                  <option value="">-- Chọn bãi đỗ --</option>
                  {parkingLots.map(lot => (
                    <option key={lot._id} value={lot._id}>{lot.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Tên khách hàng</label>
                <input 
                  value={newCard.customerName}
                  onChange={(e) => setNewCard({...newCard, customerName: e.target.value})}
                  placeholder="Nhập tên khách hàng..." 
                  style={{...searchStyle, fontWeight: 500}} 
                />
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Số điện thoại</label>
                <input 
                  value={newCard.customerPhone}
                  onChange={(e) => setNewCard({...newCard, customerPhone: e.target.value})}
                  placeholder="Nhập SĐT..." 
                  style={{...searchStyle, fontWeight: 500}} 
                />
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Biển số xe</label>
                <input 
                  value={newCard.vehicleNumber}
                  onChange={(e) => setNewCard({...newCard, vehicleNumber: e.target.value})}
                  placeholder="Nhập biển số..." 
                  style={{...searchStyle, fontWeight: 500}} 
                />
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Loại xe</label>
                <select 
                  value={newCard.vehicleType}
                  onChange={(e) => setNewCard({...newCard, vehicleType: e.target.value})}
                  style={{...searchStyle, fontWeight: 500}}
                >
                  <option value="twoWheeler">Xe máy</option>
                  <option value="fourWheeler">Ô tô</option>
                  <option value="bicycle">Xe đạp</option>
                </select>
              </div>
              <div style={{ display: "grid", gap: 6, gridColumn: "span 2" }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Ngày hết hạn</label>
                <input 
                  type="date"
                  value={newCard.expiredAt}
                  onChange={(e) => setNewCard({...newCard, expiredAt: e.target.value})}
                  style={{...searchStyle, fontWeight: 500}} 
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button 
                onClick={() => setShowAddPopup(false)}
                style={{ flex: 1, padding: "10px", background: "#f1f5f9", color: "#475569", border: "none", borderRadius: 10, fontWeight: 600, cursor: "pointer" }}
              >
                Hủy
              </button>
              <button 
                onClick={async () => {
                  setPopupError("");
                  if (!newCard.cardCode.trim() || !newCard.parkingId || !newCard.customerName || !newCard.customerPhone || !newCard.vehicleNumber || !newCard.expiredAt) {
                    setPopupError("Vui lòng điền đủ tất cả các trường");
                    return;
                  }
                  try {
                    setIsSubmitting(true);
                    await adminService.createMonthlyVehicle({
                      cardCode: newCard.cardCode.trim(),
                      parkingId: newCard.parkingId,
                      customerName: newCard.customerName,
                      customerPhone: newCard.customerPhone,
                      vehicleNumber: newCard.vehicleNumber,
                      vehicleType: newCard.vehicleType,
                      expiredAt: newCard.expiredAt
                    });
                    showMessage("success", "Đăng ký vé tháng thành công!");
                    setShowAddPopup(false);
                    setNewCard({ cardCode: "", parkingId: "", customerName: "", customerPhone: "", vehicleNumber: "", vehicleType: "twoWheeler", expiredAt: "" });
                    if (refreshData) refreshData();
                  } catch (error) {
                    setPopupError(error.response?.data?.message || "Lỗi khi đăng ký vé tháng");
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                disabled={isSubmitting}
                style={{ flex: 1, padding: "10px", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: 10, fontWeight: 600, cursor: isSubmitting ? "not-allowed" : "pointer", opacity: isSubmitting ? 0.7 : 1 }}
              >
                {isSubmitting ? "Đang xử lý..." : "Đăng ký"}
              </button>
            </div>
      </Modal>

      {editingCard && (
        <Modal isOpen={true} title="Cập nhật Vé Tháng" error={popupError}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Tên khách hàng</label>
                <input 
                  value={editingCard.customerName}
                  onChange={(e) => setEditingCard({...editingCard, customerName: e.target.value})}
                  placeholder="Nhập tên khách hàng..." 
                  style={{...searchStyle, fontWeight: 500}} 
                />
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Số điện thoại</label>
                <input 
                  value={editingCard.customerPhone}
                  onChange={(e) => setEditingCard({...editingCard, customerPhone: e.target.value})}
                  placeholder="Nhập SĐT..." 
                  style={{...searchStyle, fontWeight: 500}} 
                />
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Biển số xe</label>
                <input 
                  value={editingCard.vehicleNumber}
                  onChange={(e) => setEditingCard({...editingCard, vehicleNumber: e.target.value})}
                  placeholder="Nhập biển số..." 
                  style={{...searchStyle, fontWeight: 500}} 
                />
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Loại xe</label>
                <select 
                  value={editingCard.vehicleType}
                  onChange={(e) => setEditingCard({...editingCard, vehicleType: e.target.value})}
                  style={{...searchStyle, fontWeight: 500}}
                >
                  <option value="twoWheeler">Xe máy</option>
                  <option value="fourWheeler">Ô tô</option>
                  <option value="bicycle">Xe đạp</option>
                </select>
              </div>
              <div style={{ display: "grid", gap: 6, gridColumn: "span 2" }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Ngày hết hạn</label>
                <input 
                  type="date"
                  value={editingCard.expiredAt}
                  onChange={(e) => setEditingCard({...editingCard, expiredAt: e.target.value})}
                  style={{...searchStyle, fontWeight: 500}} 
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button 
                onClick={() => setEditingCard(null)}
                style={{ flex: 1, padding: "10px", background: "#f1f5f9", color: "#475569", border: "none", borderRadius: 10, fontWeight: 600, cursor: "pointer" }}
              >
                Hủy
              </button>
              <button 
                onClick={async () => {
                  setPopupError("");
                  if (!editingCard.customerName || !editingCard.customerPhone || !editingCard.vehicleNumber || !editingCard.expiredAt) {
                    setPopupError("Vui lòng điền đủ tất cả các trường");
                    return;
                  }
                  try {
                    setIsSubmitting(true);
                    await adminService.updateMonthlyVehicle(editingCard._id, {
                      customerName: editingCard.customerName,
                      customerPhone: editingCard.customerPhone,
                      vehicleNumber: editingCard.vehicleNumber,
                      vehicleType: editingCard.vehicleType,
                      expiredAt: editingCard.expiredAt
                    });
                    showMessage("success", "Cập nhật vé tháng thành công!");
                    setEditingCard(null);
                    if (refreshData) refreshData();
                  } catch (error) {
                    setPopupError(error.response?.data?.message || "Lỗi khi cập nhật");
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                disabled={isSubmitting}
                style={{ flex: 1, padding: "10px", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: 10, fontWeight: 600, cursor: isSubmitting ? "not-allowed" : "pointer", opacity: isSubmitting ? 0.7 : 1 }}
              >
                {isSubmitting ? "Đang xử lý..." : "Cập nhật"}
              </button>
            </div>
        </Modal>
      )}
    </div>
  );
};

export default XeThang;
