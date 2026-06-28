import React, { useState } from "react";
import { FiClock, FiSearch } from "react-icons/fi";
import { Section, PagedTable, HeaderCell, DataCell, EmptyTableState } from "../../../shared/components/TableParts";
import { formatMoney, formatDateOnly, formatTime } from "../../../shared/utils";
import Pagination from "../../../shared/components/Pagination";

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

const VisitorVehicles = ({ visitorVehicles = [] }) => {
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const [search, setSearch] = useState("");
  const [searchParking, setSearchParking] = useState("");
  const [searchVehicleType, setSearchVehicleType] = useState("");
  const [searchSlot, setSearchSlot] = useState("");
  const [searchDate, setSearchDate] = useState(new Date().toISOString().substring(0, 7));

  const handleStatClick = (statId) => {
    if (statId === "today") {
      setSearchDate(new Date().toISOString().substring(0, 7));
      setFilter("all");
    } else {
      setFilter(statId);
    }
    setCurrentPage(1);
  };

  const filtered = visitorVehicles.filter(v => {
    const vNumber = (v.vehicleNumber || "").toLowerCase();
    const sCode = (v.sessionCode || "").toLowerCase();
    const matchesSearch = vNumber.includes(search.toLowerCase()) || sCode.includes(search.toLowerCase());
    const matchesParking = !searchParking || v.parkingId?._id === searchParking;
    const matchesVehicleType = !searchVehicleType || v.vehicleType === searchVehicleType;
    const matchesSlot = !searchSlot || v.slotId?.slotCode?.toLowerCase().includes(searchSlot.toLowerCase());
    const matchesFilter = filter === "all" ? true : v.status === filter;

    let matchesDate = true;
    if (searchDate) {
      const dateStr = searchDate;
      const entryStr = new Date(v.entryTime).toISOString().substring(0, 7);
      const exitStr = v.exitTime ? new Date(v.exitTime).toISOString().substring(0, 7) : null;
      matchesDate = entryStr === dateStr || exitStr === dateStr;
    }

    return matchesSearch && matchesParking && matchesVehicleType && matchesSlot && matchesFilter && matchesDate;
  });

  const currentData = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const stats = [
    { id: "all", label: "Tổng vé lượt", value: visitorVehicles.length, color: "var(--color-primary)" },
    { id: "active", label: "Đang trong bãi", value: visitorVehicles.filter(v => v.status === "active").length, color: "var(--color-success)" },
    { id: "completed", label: "Đã hoàn thành", value: visitorVehicles.filter(v => v.status === "completed").length, color: "#94a3b8" },
    { id: "today", label: "Lượt xe hôm nay", value: visitorVehicles.filter(v => formatDateOnly(v.entryTime) === formatDateOnly(new Date())).length, color: "#6366f1" },
  ];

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
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>QUẢN LÝ THẺ LƯỢT</h2>
        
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
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 12,
        padding: "0 4px"
      }}>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Biển số / Mã phiên</label>
          <div style={{ position: "relative" }}>
            <FiSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
            <input
              placeholder="Nhập biển số hoặc mã..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ ...searchStyle, paddingLeft: 32 }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Loại xe</label>
          <select 
            value={searchVehicleType}
            onChange={(e) => setSearchVehicleType(e.target.value)}
            style={searchStyle}
          >
            <option value="">Tất cả</option>
            <option value="motorbike">Xe máy</option>
            <option value="car">Ô tô</option>
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Ô đỗ</label>
          <input
            placeholder="Mã ô đỗ..."
            value={searchSlot}
            onChange={(e) => setSearchSlot(e.target.value)}
            style={searchStyle}
          />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Trạng thái</label>
          <select 
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setCurrentPage(1); }}
            style={searchStyle}
          >
            <option value="all">Tất cả</option>
            <option value="active">Đang trong bãi</option>
            <option value="completed">Đã hoàn thành</option>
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
              <HeaderCell alignCenter>Mã phiên</HeaderCell>
              <HeaderCell alignCenter>Biển số</HeaderCell>
              <HeaderCell alignCenter>Loại xe</HeaderCell>
              <HeaderCell alignCenter>Bãi đỗ</HeaderCell>
              <HeaderCell alignCenter>Ô đỗ</HeaderCell>
              <HeaderCell alignCenter>Giờ vào</HeaderCell>
              <HeaderCell alignCenter>Giờ ra</HeaderCell>
              <HeaderCell alignCenter>Thanh toán</HeaderCell>
            </tr>
          </thead>
          <tbody>
            {currentData.map((session, index) => (
              <tr key={session._id} style={{ fontWeight: 800 }}>
                <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                <DataCell alignCenter>{session.sessionCode}</DataCell>
                <DataCell alignCenter>{session.vehicleNumber}</DataCell>
                <DataCell alignCenter>{session.vehicleType === "car" ? "Ô TÔ" : "XE MÁY"}</DataCell>
                <DataCell alignCenter>{session.parkingId?.name || "-"}</DataCell>
                <DataCell alignCenter>{session.slotId?.slotCode || "-"}</DataCell>
                <DataCell alignCenter>
                  <div style={{ fontSize: 13 }}>
                    {formatTime(session.entryTime)} - {formatDateOnly(session.entryTime)}
                  </div>
                </DataCell>
                <DataCell alignCenter>
                  {session.exitTime ? (
                    <div style={{ fontSize: 13 }}>
                      {formatTime(session.exitTime)} - {formatDateOnly(session.exitTime)}
                    </div>
                  ) : "-"}
                </DataCell>
                <DataCell alignCenter money>{formatMoney(session.totalAmount + session.fineAmount)}</DataCell>
              </tr>
            ))}
            {currentData.length === 0 && (
              <tr>
                <td colSpan="9" style={{ padding: 0 }}>
                  <EmptyTableState>Không có lượt xe nào phù hợp.</EmptyTableState>
                </td>
              </tr>
            )}
          </tbody>
        </PagedTable>
      </Section>
    </div>
  );
};

export default VisitorVehicles;
