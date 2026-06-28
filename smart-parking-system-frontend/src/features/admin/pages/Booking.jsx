import React, { useState } from "react";
import { FiCalendar, FiFilter, FiCheck, FiTrash2, FiEye } from "react-icons/fi";
import { Section, PagedTable, HeaderCell, DataCell, EmptyTableState } from "../../../shared/components/TableParts";
import { formatMoney, formatDateOnly, formatTime } from "../../../shared/utils";
import Pagination from "../../../shared/components/Pagination";
import Modal from "../../../shared/components/Modal";
import { adminService } from "../../../infrastructure/api";

const Booking = ({ operations = {}, loading, showMessage }) => {
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const [searchCode, setSearchCode] = useState("");
  const [searchPlate, setSearchPlate] = useState("");
  const [searchType, setSearchType] = useState("all");
  const [searchParking, setSearchParking] = useState("all");
  const [searchSlot, setSearchSlot] = useState("");
  const [searchDate, setSearchDate] = useState(new Date().toISOString().substring(0, 7));

  const [realBookings, setRealBookings] = useState([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popupError, setPopupError] = useState("");

  const loadBookings = async () => {
    try {
      setIsLoadingBookings(true);
      const res = await adminService.getBookings();
      if (res.data?.success) {
        setRealBookings(res.data.data.bookings || []);
      }
    } catch (error) {
      console.error("Lỗi khi tải booking", error);
    } finally {
      setIsLoadingBookings(false);
    }
  };

  React.useEffect(() => {
    loadBookings();
  }, []);

  const bookings = realBookings;

  const filtered = bookings.filter(b => {
    const matchesStatus = filter === "all" ? true : b.bookingStatus === filter;
    const matchesCode = b.bookingId?.toLowerCase().includes(searchCode.toLowerCase());
    const matchesPlate = b.vehicleNumber?.toLowerCase().includes(searchPlate.toLowerCase());
    const matchesType = searchType === "all" ? true : b.vehicleType === searchType;
    const matchesParking = searchParking === "all" ? true : b.parkingId?._id === searchParking;
    const matchesSlot = !searchSlot || b.slotId?.slotCode?.toLowerCase().includes(searchSlot.toLowerCase());
    
    let matchesTime = true;
    if (searchDate) {
      const dateMonth = searchDate;
      const startMonth = new Date(b.startTime).toISOString().substring(0, 7);
      matchesTime = startMonth === dateMonth;
    }

    return matchesStatus && matchesCode && matchesPlate && matchesType && matchesParking && matchesSlot && matchesTime;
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

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentData = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const stats = [
    { id: "all", label: "Tổng Booking", value: bookings.length, color: "var(--color-primary)" },
    { id: "pending", label: "Chờ xử lý", value: bookings.filter(b => b.bookingStatus === "pending").length, color: "#eab308" },
    { id: "confirmed", label: "Đã xác nhận", value: bookings.filter(b => b.bookingStatus === "confirmed").length, color: "var(--color-success)" },
    { id: "parked", label: "Đang đỗ", value: bookings.filter(b => b.bookingStatus === "parked").length, color: "#3b82f6" },
    { id: "completed", label: "Hoàn thành", value: bookings.filter(b => b.bookingStatus === "completed").length, color: "#6366f1" },
    { id: "cancelled", label: "Đã hủy", value: bookings.filter(b => b.bookingStatus === "cancelled").length, color: "var(--color-danger)" },
    { id: "overdue", label: "Quá hạn", value: bookings.filter(b => b.bookingStatus === "overdue").length, color: "#f97316" },
  ];

  const handleStatClick = (statId) => {
    setFilter(statId);
    setCurrentPage(1);
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "confirmed": return "Đã xác nhận";
      case "completed": return "Hoàn thành";
      case "cancelled": return "Đã hủy";
      case "pending": return "Chờ xử lý";
      case "overdue": return "Quá hạn";
      case "parked": return "Đang đỗ";
      default: return status;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, color: "#1e293b" }}>
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        flexWrap: "wrap",
        gap: 12,
        margin: "0 0 4px 4px" 
      }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>QUẢN LÝ ĐẶT CHỖ</h2>
        
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: 8,
            background: "#fff",
            padding: "8px 14px",
            borderRadius: 10,
            border: "1px solid var(--color-border)",
            boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
          }}>
            <input 
              type="month" 
              value={searchDate} 
              onChange={(e) => setSearchDate(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                fontSize: 14,
                fontWeight: 700,
                color: "#1e293b",
                fontFamily: "inherit",
                cursor: "pointer"
              }}
            />
          </div>
          <button
            onClick={() => setSearchDate(new Date().toISOString().substring(0, 7))}
            disabled={searchDate === new Date().toISOString().substring(0, 7)}
            style={{
              padding: "10px 16px",
              background: searchDate === new Date().toISOString().substring(0, 7) ? "#e2e8f0" : "var(--color-primary)",
              color: searchDate === new Date().toISOString().substring(0, 7) ? "#94a3b8" : "#fff",
              border: "none",
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 13,
              cursor: searchDate === new Date().toISOString().substring(0, 7) ? "default" : "pointer",
              transition: "all 0.2s"
            }}
          >
            Hiện tại
          </button>
        </div>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 16
      }}>
        {stats.map((stat, i) => (
          <div 
            key={i} 
            onClick={() => handleStatClick(stat.id)}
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

      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: 12,
        padding: "0 4px"
      }}>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Mã Booking</label>
          <input placeholder="Nhập mã..." value={searchCode} onChange={(e) => setSearchCode(e.target.value)} style={searchStyle} />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Biển số</label>
          <input placeholder="Tìm biển số..." value={searchPlate} onChange={(e) => setSearchPlate(e.target.value)} style={searchStyle} />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Loại xe</label>
          <select value={searchType} onChange={(e) => setSearchType(e.target.value)} style={searchStyle}>
            <option value="all">Tất cả</option>
            <option value="motorbike">Xe máy</option>
            <option value="car">Ô tô</option>
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Bãi đỗ</label>
          <select value={searchParking} onChange={(e) => setSearchParking(e.target.value)} style={searchStyle}>
            <option value="all">Tất cả bãi</option>
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Ô đỗ</label>
          <input placeholder="Mã ô đỗ..." value={searchSlot} onChange={(e) => setSearchSlot(e.target.value)} style={searchStyle} />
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
              <HeaderCell alignCenter>Mã đặt chỗ</HeaderCell>
              <HeaderCell alignCenter>Khách hàng</HeaderCell>
              <HeaderCell alignCenter>Biển số</HeaderCell>
              <HeaderCell alignCenter>Loại xe</HeaderCell>
              <HeaderCell alignCenter>Bãi đỗ</HeaderCell>
              <HeaderCell alignCenter>Ô đỗ</HeaderCell>
              <HeaderCell alignCenter>Thời gian vào</HeaderCell>
              <HeaderCell alignCenter>Tổng tiền</HeaderCell>
              <HeaderCell alignCenter>Trạng thái</HeaderCell>
              <HeaderCell alignCenter>Thao tác</HeaderCell>
            </tr>
          </thead>
          <tbody>
            {currentData.map((b, index) => (
              <tr key={b._id} style={{ fontWeight: 800 }}>
                <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                <DataCell alignCenter>{b.bookingId}</DataCell>
                <DataCell alignCenter>{b.userId?.name || "Khách vãng lai"}</DataCell>
                <DataCell alignCenter>{b.vehicleNumber}</DataCell>
                <DataCell alignCenter>{b.vehicleType === "car" ? "Ô TÔ" : "XE MÁY"}</DataCell>
                <DataCell alignCenter>{b.parkingId?.name || "N/A"}</DataCell>
                <DataCell alignCenter>{b.slotId?.slotCode || "-"}</DataCell>
                <DataCell alignCenter>
                  <div style={{ fontSize: 13 }}>
                    {formatTime(b.startTime)} - {formatDateOnly(b.startTime)}
                  </div>
                </DataCell>
                <DataCell alignCenter money>{formatMoney(b.totalAmount)}</DataCell>
                <DataCell alignCenter>
                  <span style={{
                    color: b.bookingStatus === "confirmed" ? "#166534" : b.bookingStatus === "completed" ? "var(--color-primary)" : "#991b1b",
                    fontSize: 12,
                    textTransform: "uppercase"
                  }}>
                    {getStatusLabel(b.bookingStatus)}
                  </span>
                </DataCell>
                <DataCell alignCenter>
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 18, display: "flex", justifyContent: "center" }}>
                      {b.bookingStatus === "pending" && (
                        <button onClick={() => {
                          setPopupError("");
                          setEditingBooking(b);
                        }} style={{ background: "none", border: "none", cursor: "pointer", color: "#166534", padding: 0 }} title="Duyệt"><FiCheck size={18} /></button>
                      )}
                    </div>
                    <button onClick={async () => {
                      if (!window.confirm("Bạn có chắc chắn muốn xóa Booking này?")) return;
                      try {
                        await adminService.deleteBooking(b._id);
                        if (showMessage) showMessage("success", "Xóa Booking thành công");
                        loadBookings();
                      } catch (error) {
                        if (showMessage) showMessage("error", error.response?.data?.message || "Lỗi khi xóa");
                      }
                    }} style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444", padding: 0 }} title="Xóa"><FiTrash2 size={16} /></button>
                  </div>
                </DataCell>
              </tr>
            ))}
            {currentData.length === 0 && (
              <tr>
                <td colSpan="11" style={{ padding: 0 }}>
                  <EmptyTableState>Không tìm thấy lịch đặt chỗ nào phù hợp.</EmptyTableState>
                </td>
              </tr>
            )}
          </tbody>
        </PagedTable>
      </Section>

      {editingBooking && (
        <Modal isOpen={true} title="Xác nhận đặt chỗ" error={popupError}>
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{ fontSize: 14, color: "#475569", lineHeight: 1.5 }}>
              Bạn có chắc chắn muốn duyệt đơn <b>{editingBooking.bookingId}</b>?
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
              <button 
                onClick={() => setEditingBooking(null)}
                style={{ flex: 1, padding: "10px", background: "#f1f5f9", color: "#475569", border: "none", borderRadius: 10, fontWeight: 600, cursor: "pointer" }}
              >
                Hủy
              </button>
              <button 
                onClick={async () => {
                  setPopupError("");
                  try {
                    setIsSubmitting(true);
                    await adminService.updateBooking(editingBooking._id, { bookingStatus: "confirmed" });
                    if (showMessage) showMessage("success", "Duyệt Booking thành công");
                    setEditingBooking(null);
                    loadBookings();
                  } catch (error) {
                    setPopupError(error.response?.data?.message || "Lỗi cập nhật");
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                disabled={isSubmitting}
                style={{ flex: 1, padding: "10px", background: "#166534", color: "#fff", border: "none", borderRadius: 10, fontWeight: 600, cursor: isSubmitting ? "not-allowed" : "pointer" }}
              >
                {isSubmitting ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Booking;
