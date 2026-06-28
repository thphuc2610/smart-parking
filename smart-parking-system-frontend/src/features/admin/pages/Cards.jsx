import React, { useState } from "react";
import { FiCreditCard, FiPlus, FiFilter, FiEdit2, FiTrash2, FiSearch } from "react-icons/fi";
import { Section, PagedTable, HeaderCell, DataCell, EmptyTableState } from "../../../shared/components/TableParts";
import { formatDateOnly } from "../../../shared/utils";
import Pagination from "../../../shared/components/Pagination";
import { adminService } from "../../../infrastructure/api";
import Modal from "../../../shared/components/Modal";

const searchStyle = {
  padding: "8px 12px",
  border: "1px solid var(--color-border)",
  borderRadius: 10,
  fontSize: 13,
  background: "#fff",
  width: "100%",
  boxSizing: "border-box",
  fontWeight: 700,
  color: "#334155"
};

const Cards = ({ cards = [], parkingLots = [], loading, showMessage, refreshData }) => {
  const [showAddPopup, setShowAddPopup] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [newCard, setNewCard] = useState({ 
    cardCode: "", cardType: "rfid", parkingId: "", 
    customerName: "", customerPhone: "", vehicleNumber: "", vehicleType: "twoWheeler", expiredAt: "" 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popupError, setPopupError] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [dateToFilter, setDateToFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const filtered = cards.filter(card => {
    const matchesType = filterType === "all" || card.cardType === filterType;
    const matchesSearch = card.cardCode?.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesDate = true;
    if (dateFilter) matchesDate = matchesDate && new Date(card.createdAt) >= new Date(dateFilter);
    if (dateToFilter) matchesDate = matchesDate && new Date(card.createdAt) <= new Date(dateToFilter + "T23:59:59");
    
    return matchesType && matchesSearch && matchesDate;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentData = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa thẻ này?")) return;
    try {
      await adminService.deleteCard(id);
      showMessage("success", "Xóa thẻ thành công");
      if (refreshData) refreshData();
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Lỗi khi xóa thẻ");
    }
  };

  const stats = [
    { id: "all", label: "Tổng số thẻ", value: cards.length, color: "var(--color-primary)" },
    { id: "active", label: "Thẻ hoạt động", value: cards.filter(c => c.status === "active").length, color: "var(--color-success)", isStatus: true },
    { id: "monthly", label: "Thẻ vé tháng", value: cards.filter(c => c.cardType === "monthly").length, color: "#6366f1" },
    { id: "visitor", label: "Thẻ vé lượt", value: cards.filter(c => c.cardType === "visitor").length, color: "#94a3b8" },
  ];

  const handleStatClick = (stat) => {
    if (stat.id === "all") {
      setFilterType("all");
    } else if (!stat.isStatus) {
      setFilterType(stat.id);
    }
    setCurrentPage(1);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, color: "#1e293b" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 4px" }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>QUẢN LÝ THẺ</h2>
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
         Thêm thẻ
        </button>
      </header>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 16
      }}>
        {stats.map((stat, i) => (
          <div 
            key={i} 
            onClick={() => handleStatClick(stat)}
            style={{
              background: "#fff",
              padding: "16px",
              borderRadius: 14,
              border: "1px solid var(--color-border)",
              cursor: "pointer",
              transition: "all 0.2s",
              borderColor: (filterType === stat.id) ? stat.color : "var(--color-border)",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", marginBottom: 6, textTransform: "uppercase" }}>{stat.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 12,
        padding: "0 4px"
      }}>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Số thẻ</label>
          <div style={{ position: "relative" }}>
            <FiSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
            <input
              placeholder="Nhập số thẻ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ ...searchStyle, paddingLeft: 32 }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Loại thẻ</label>
          <select 
            value={filterType}
            onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
            style={searchStyle}
          >
            <option value="all">Tất cả loại</option>
            <option value="rfid">RFID</option>
            <option value="monthly">Vé tháng</option>
            <option value="visitor">Vé lượt</option>
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Ngày tạo từ</label>
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} style={searchStyle} />
        </div>
        
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Ngày tạo đến</label>
          <input type="date" value={dateToFilter} onChange={(e) => setDateToFilter(e.target.value)} style={searchStyle} />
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
              <HeaderCell alignCenter>Số thẻ (Card ID)</HeaderCell>
              <HeaderCell alignCenter>Loại thẻ</HeaderCell>
              <HeaderCell alignCenter>Trạng thái</HeaderCell>
              <HeaderCell alignCenter>Bãi đỗ</HeaderCell>
              <HeaderCell alignCenter>Ngày tạo</HeaderCell>
              <HeaderCell alignCenter>Thao tác</HeaderCell>
            </tr>
          </thead>
          <tbody>
            {currentData.map((card, index) => (
              <tr key={card._id} style={{ fontWeight: 500 }}>
                <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                <DataCell alignCenter primary style={{ fontWeight: 700 }}>{card.cardCode}</DataCell>
                <DataCell alignCenter>{card.cardType === "monthly" ? "VÉ THÁNG" : card.cardType === "visitor" ? "VÉ LƯỢT" : "RFID"}</DataCell>
                <DataCell alignCenter>
                  <span style={{
                    color: card.status === "active" ? "#166534" : "#991b1b",
                    fontSize: 12,
                    fontWeight: 800
                  }}>
                    {card.status === "active" ? "HOẠT ĐỘNG" : "ĐANG KHÓA"}
                  </span>
                </DataCell>
                <DataCell alignCenter>{card.parkingId?.name || "---"}</DataCell>
                <DataCell alignCenter>{formatDateOnly(card.createdAt)}</DataCell>
                <DataCell alignCenter>
                  <button onClick={() => {
                    setPopupError("");
                    setEditingCard({...card, parkingId: card.parkingId?._id || card.parkingId});
                  }} style={{ background: "none", border: "none", cursor: "pointer", color: "#3b82f6", marginRight: 12 }} title="Sửa"><FiEdit2 size={16} /></button>
                  <button onClick={() => handleDelete(card._id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444" }} title="Xóa"><FiTrash2 size={16} /></button>
                </DataCell>
              </tr>
            ))}
            {currentData.length === 0 && (
              <tr>
                <td colSpan="7" style={{ padding: 0 }}>
                  <EmptyTableState>Không tìm thấy thẻ nào phù hợp.</EmptyTableState>
                </td>
              </tr>
            )}
          </tbody>
        </PagedTable>
      </Section>

      <Modal isOpen={showAddPopup} title="Thêm Thẻ Mới" error={popupError}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ display: "grid", gap: 6, gridColumn: "span 2" }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Số thẻ</label>
            <input 
              value={newCard.cardCode}
              onChange={(e) => setNewCard({...newCard, cardCode: e.target.value})}
              placeholder="Nhập số thẻ..." 
              style={{...searchStyle, fontWeight: 500}} 
            />
          </div>
          <div style={{ display: "grid", gap: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Loại thẻ</label>
            <select 
              value={newCard.cardType}
              onChange={(e) => setNewCard({...newCard, cardType: e.target.value})}
              style={{...searchStyle, fontWeight: 500}}
            >
              <option value="rfid">RFID</option>
              <option value="monthly">Vé tháng</option>
              <option value="visitor">Vé lượt</option>
            </select>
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

          <div style={{ display: "grid", gap: 6, opacity: newCard.cardType !== "monthly" ? 0.6 : 1 }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Tên khách hàng</label>
            <input 
              value={newCard.customerName}
              onChange={(e) => setNewCard({...newCard, customerName: e.target.value})}
              placeholder="Nhập tên khách hàng..." 
              disabled={newCard.cardType !== "monthly"}
              style={{...searchStyle, fontWeight: 500, background: newCard.cardType !== "monthly" ? "#f8fafc" : "#fff", cursor: newCard.cardType !== "monthly" ? "not-allowed" : "text"}} 
            />
          </div>
          <div style={{ display: "grid", gap: 6, opacity: newCard.cardType !== "monthly" ? 0.6 : 1 }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Số điện thoại</label>
            <input 
              value={newCard.customerPhone}
              onChange={(e) => setNewCard({...newCard, customerPhone: e.target.value})}
              placeholder="Nhập SĐT..." 
              disabled={newCard.cardType !== "monthly"}
              style={{...searchStyle, fontWeight: 500, background: newCard.cardType !== "monthly" ? "#f8fafc" : "#fff", cursor: newCard.cardType !== "monthly" ? "not-allowed" : "text"}} 
            />
          </div>
          <div style={{ display: "grid", gap: 6, opacity: newCard.cardType !== "monthly" ? 0.6 : 1 }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Biển số xe</label>
            <input 
              value={newCard.vehicleNumber}
              onChange={(e) => setNewCard({...newCard, vehicleNumber: e.target.value})}
              placeholder="Nhập biển số..." 
              disabled={newCard.cardType !== "monthly"}
              style={{...searchStyle, fontWeight: 500, background: newCard.cardType !== "monthly" ? "#f8fafc" : "#fff", cursor: newCard.cardType !== "monthly" ? "not-allowed" : "text"}} 
            />
          </div>
          <div style={{ display: "grid", gap: 6, opacity: newCard.cardType !== "monthly" ? 0.6 : 1 }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Loại xe</label>
            <select 
              value={newCard.vehicleType}
              onChange={(e) => setNewCard({...newCard, vehicleType: e.target.value})}
              disabled={newCard.cardType !== "monthly"}
              style={{...searchStyle, fontWeight: 500, background: newCard.cardType !== "monthly" ? "#f8fafc" : "#fff", cursor: newCard.cardType !== "monthly" ? "not-allowed" : "pointer"}}
            >
              <option value="twoWheeler">Xe máy</option>
              <option value="fourWheeler">Ô tô</option>
              <option value="bicycle">Xe đạp</option>
            </select>
          </div>
          <div style={{ display: "grid", gap: 6, opacity: newCard.cardType !== "monthly" ? 0.6 : 1, gridColumn: "span 2" }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Ngày hết hạn</label>
            <input 
              type="date"
              value={newCard.expiredAt}
              onChange={(e) => setNewCard({...newCard, expiredAt: e.target.value})}
              disabled={newCard.cardType !== "monthly"}
              style={{...searchStyle, fontWeight: 500, background: newCard.cardType !== "monthly" ? "#f8fafc" : "#fff", cursor: newCard.cardType !== "monthly" ? "not-allowed" : "text"}} 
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
              if (!newCard.cardCode.trim()) {
                setPopupError("Vui lòng nhập mã thẻ");
                return;
              }
              if (!newCard.parkingId) {
                setPopupError("Vui lòng chọn bãi đỗ");
                return;
              }
              try {
                setIsSubmitting(true);
                if (newCard.cardType === "monthly") {
                  if (!newCard.customerName || !newCard.customerPhone || !newCard.vehicleNumber || !newCard.expiredAt) {
                    setPopupError("Vui lòng điền đủ thông tin khách hàng và ngày hết hạn");
                    setIsSubmitting(false);
                    return;
                  }
                  await adminService.createMonthlyVehicle({
                    cardCode: newCard.cardCode.trim(),
                    parkingId: newCard.parkingId,
                    customerName: newCard.customerName,
                    customerPhone: newCard.customerPhone,
                    vehicleNumber: newCard.vehicleNumber,
                    vehicleType: newCard.vehicleType,
                    expiredAt: newCard.expiredAt
                  });
                } else {
                  await adminService.createCard({
                    cardCode: newCard.cardCode.trim(),
                    cardType: newCard.cardType,
                    parkingId: newCard.parkingId
                  });
                }
                showMessage("success", "Thêm thẻ thành công!");
                setShowAddPopup(false);
                setNewCard({ cardCode: "", cardType: "rfid", parkingId: "", customerName: "", customerPhone: "", vehicleNumber: "", vehicleType: "twoWheeler", expiredAt: "" });
                if (refreshData) refreshData();
              } catch (error) {
                setPopupError(error.response?.data?.message || "Lỗi khi thêm thẻ");
              } finally {
                setIsSubmitting(false);
              }
            }}
            disabled={isSubmitting}
            style={{ flex: 1, padding: "10px", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: 10, fontWeight: 600, cursor: isSubmitting ? "not-allowed" : "pointer", opacity: isSubmitting ? 0.7 : 1 }}
          >
            {isSubmitting ? "Đang xử lý..." : "Xác nhận"}
          </button>
        </div>
      </Modal>

      <Modal isOpen={!!editingCard} title="Cập nhật Thẻ" error={popupError}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ display: "grid", gap: 6, gridColumn: "span 2" }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Số thẻ</label>
            <input 
              value={editingCard?.cardCode || ""}
              onChange={(e) => setEditingCard({...editingCard, cardCode: e.target.value})}
              placeholder="Nhập số thẻ..." 
              style={{...searchStyle, fontWeight: 500}} 
            />
          </div>
          <div style={{ display: "grid", gap: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Loại thẻ</label>
            <select 
              value={editingCard?.cardType || ""}
              onChange={(e) => setEditingCard({...editingCard, cardType: e.target.value})}
              style={{...searchStyle, fontWeight: 500}}
            >
              <option value="rfid">RFID</option>
              <option value="monthly">Vé tháng</option>
              <option value="visitor">Vé lượt</option>
            </select>
          </div>
          <div style={{ display: "grid", gap: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Trạng thái</label>
            <select 
              value={editingCard?.status || ""}
              onChange={(e) => setEditingCard({...editingCard, status: e.target.value})}
              style={{...searchStyle, fontWeight: 500}}
            >
              <option value="active">Hoạt động</option>
              <option value="inactive">Đã khóa</option>
            </select>
          </div>
          <div style={{ display: "grid", gap: 6, gridColumn: "span 2" }}>
            <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Bãi đỗ</label>
            <select 
              value={editingCard?.parkingId || ""}
              onChange={(e) => setEditingCard({...editingCard, parkingId: e.target.value})}
              style={{...searchStyle, fontWeight: 500}}
            >
              <option value="">-- Chọn bãi đỗ --</option>
              {parkingLots.map(lot => (
                <option key={lot._id} value={lot._id}>{lot.name}</option>
              ))}
            </select>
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
              if (!editingCard.cardCode.trim()) {
                setPopupError("Vui lòng nhập mã thẻ");
                return;
              }
              if (!editingCard.parkingId) {
                setPopupError("Vui lòng chọn bãi đỗ");
                return;
              }
              try {
                setIsSubmitting(true);
                await adminService.updateCard(editingCard._id, {
                  cardCode: editingCard.cardCode.trim(),
                  cardType: editingCard.cardType,
                  status: editingCard.status,
                  parkingId: editingCard.parkingId
                });
                showMessage("success", "Cập nhật thẻ thành công!");
                setEditingCard(null);
                if (refreshData) refreshData();
              } catch (error) {
                setPopupError(error.response?.data?.message || "Lỗi khi cập nhật thẻ");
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
    </div>
  );
};

export default Cards;
