import React, { useState } from "react";
import { FiSearch, FiCalendar } from "react-icons/fi";
import { Section, PagedTable, HeaderCell, DataCell, EmptyTableState } from "../../../shared/components/TableParts";
import { formatDateOnly, formatTime } from "../../../shared/utils";
import LicensePlatePreview from "../../staff/components/LicensePlatePreview";
import Pagination from "../../../shared/components/Pagination";
import { adminService, parkingService } from "../../../infrastructure/api";

const TraCuuXe = ({ visitorVehicles = [], loading, hideTitle = false }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [plate, setPlate] = useState("");
  const [searchParking, setSearchParking] = useState("all");
  const [searchSlot, setSearchSlot] = useState("");
  const [searchEntryStaff, setSearchEntryStaff] = useState("");
  const [searchExitStaff, setSearchExitStaff] = useState("");
  const [vehicleType, setVehicleType] = useState("all");
  const [searchDate, setSearchDate] = useState(new Date().toISOString().substring(0, 7));
  const [entryTime, setEntryTime] = useState("");
  const [exitTime, setExitTime] = useState("");
  const [staffOptions, setStaffOptions] = useState([]);
  const [parkingOptions, setParkingOptions] = useState([]);
  const itemsPerPage = 15;

  React.useEffect(() => {
    adminService.getUsers().then(res => {
      if (res.data?.success) {
        const allUsers = res.data.data || [];
        const staffs = allUsers.filter(u => u.role === "staff" || u.role === "admin");
        setStaffOptions(staffs);
      }
    }).catch(err => console.error("Fetch users failed", err));

    parkingService.getAllParking().then(res => {
      if (res.data?.success) {
        setParkingOptions(res.data.data || []);
      }
    }).catch(err => console.error("Fetch parkings failed", err));
  }, []);

  const normalizedVehicles = visitorVehicles.map(v => ({
    ...v,
    entryTime: v.entryTime || v.startTime || v.parkedAt,
    exitTime: v.exitTime || v.endTime,
    status: v.status || v.sessionStatus
  }));

  const dateFilteredVehicles = normalizedVehicles.filter(v => {
    if (!searchDate) return true;
    const dateStr = searchDate;
    const entryStr = new Date(v.entryTime).toISOString().substring(0, 7);
    const exitStr = v.exitTime ? new Date(v.exitTime).toISOString().substring(0, 7) : null;
    return entryStr === dateStr || exitStr === dateStr;
  });

  const filtered = dateFilteredVehicles.filter(v => {
    const matchesFilter = filter === "all" ? true : (filter === "active" ? v.status === "active" : v.status === "completed");
    const matchesPlate = v.vehicleNumber?.toLowerCase().includes(plate.toLowerCase());
    const matchesParking = searchParking === "all" ? true : v.parkingId?._id === searchParking || v.parkingId === searchParking;
    const matchesSlot = !searchSlot || v.slotId?.slotCode?.toLowerCase().includes(searchSlot.toLowerCase());
    const matchesEntryStaff = !searchEntryStaff || 
      (v.entryVerifiedBy?.fullName || v.entryVerifiedBy?.name)?.toLowerCase().includes(searchEntryStaff.toLowerCase());
    const matchesExitStaff = !searchExitStaff || 
      (v.exitVerifiedBy?.fullName || v.exitVerifiedBy?.name)?.toLowerCase().includes(searchExitStaff.toLowerCase());
    const matchesType = vehicleType === "all" ? true : v.vehicleType === vehicleType;
    
    let matchesEntry = true;
    if (entryTime) matchesEntry = matchesEntry && new Date(v.entryTime) >= new Date(entryTime);

    let matchesExit = true;
    if (exitTime) {
      matchesExit = matchesExit && v.exitTime && new Date(v.exitTime) <= new Date(exitTime);
    }
    
    return matchesFilter && matchesPlate && matchesParking && matchesSlot && matchesEntryStaff && matchesExitStaff && matchesType && matchesEntry && matchesExit;
  });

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

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentData = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const stats = [
    { id: "all", label: "Tổng lượt xe", value: dateFilteredVehicles.length, color: "var(--color-primary)" },
    { id: "active", label: "Xe trong bãi", value: dateFilteredVehicles.filter(v => v.status === "active").length, color: "var(--color-success)" },
    { id: "completed", label: "Lượt xe ra", value: dateFilteredVehicles.filter(v => v.status === "completed").length, color: "#94a3b8" },
  ];

  const handleStatClick = (statId) => {
    setFilter(statId);
    setCurrentPage(1);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, color: "#1e293b" }}>
      <div style={{ 
        display: "flex", 
        justifyContent: hideTitle ? "flex-end" : "space-between", 
        alignItems: "center", 
        flexWrap: "wrap",
        gap: 12,
        margin: "0 0 4px 4px" 
      }}>
        {!hideTitle && <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, textTransform: "uppercase" }}>Tra cứu lượt xe</h2>}
        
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
              onChange={(e) => {
                setSearchDate(e.target.value);
                setCurrentPage(1);
              }} 
              style={{ 
                border: "none", 
                outline: "none", 
                fontSize: 14, 
                fontWeight: 800, 
                color: "#1e293b",
                cursor: "pointer",
                background: "transparent"
              }} 
            />
          </div>

          <button
            onClick={() => {
              setPlate("");
              setSearchParking("all");
              setSearchSlot("");
              setVehicleType("all");
              setSearchEntryStaff("");
              setSearchExitStaff("");
              setSearchDate(new Date().toISOString().substring(0, 7));
              setEntryTime("");
              setExitTime("");
              setFilter("all");
              setCurrentPage(1);
            }}
            disabled={searchDate === new Date().toISOString().substring(0, 7) && !plate && searchParking === "all" && !searchSlot && !searchEntryStaff && !searchExitStaff && vehicleType === "all" && !entryTime && !exitTime && filter === "all"}
            style={{
              padding: "8px 16px",
              fontSize: 13,
              fontWeight: 800,
              color: (searchDate === new Date().toISOString().substring(0, 7) && !plate && searchParking === "all" && !searchSlot && !searchEntryStaff && !searchExitStaff && vehicleType === "all" && !entryTime && !exitTime && filter === "all") ? "#94a3b8" : "#fff",
              background: (searchDate === new Date().toISOString().substring(0, 7) && !plate && searchParking === "all" && !searchSlot && !searchEntryStaff && !searchExitStaff && vehicleType === "all" && !entryTime && !exitTime && filter === "all") ? "#e2e8f0" : "var(--color-primary)",
              border: "none",
              borderRadius: 10,
              cursor: (searchDate === new Date().toISOString().substring(0, 7) && !plate && searchParking === "all" && !searchSlot && !searchEntryStaff && !searchExitStaff && vehicleType === "all" && !entryTime && !exitTime && filter === "all") ? "default" : "pointer",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
              transition: "all 0.2s ease",
              height: 38,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            HIỆN TẠI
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
        gridTemplateColumns: hideTitle ? "repeat(auto-fit, minmax(140px, 1fr))" : "repeat(4, 1fr)",
        gap: 12,
        padding: "0 4px",
        overflowX: "hidden"
      }}>
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Biển số</label>
          <div style={{ position: "relative" }}>
            <FiSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
            <input
              placeholder="Tìm biển số..."
              value={plate}
              onChange={(e) => { setPlate(e.target.value); setCurrentPage(1); }}
              style={{ ...searchStyle, paddingLeft: 32 }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Bãi đỗ</label>
          <select 
            value={searchParking}
            onChange={(e) => { setSearchParking(e.target.value); setCurrentPage(1); }}
            style={searchStyle}
          >
            <option value="all">Tất cả bãi</option>
            {parkingOptions.map(p => (
              <option key={p._id} value={p._id}>{p.name || "VehicleFlow Demo Parking"}</option>
            ))}
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Ô đỗ</label>
          <input
            placeholder="Mã ô đỗ..."
            value={searchSlot}
            onChange={(e) => { setSearchSlot(e.target.value); setCurrentPage(1); }}
            style={searchStyle}
          />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Loại xe</label>
          <select 
            value={vehicleType}
            onChange={(e) => { setVehicleType(e.target.value); setCurrentPage(1); }}
            style={searchStyle}
          >
            <option value="all">Tất cả loại</option>
            <option value="motorbike">Xe máy</option>
            <option value="car">Ô tô</option>
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Nhân viên (Vào)</label>
          <select 
            value={searchEntryStaff}
            onChange={(e) => { setSearchEntryStaff(e.target.value); setCurrentPage(1); }}
            style={searchStyle}
          >
            <option value="">Tất cả</option>
            {staffOptions.map(staff => {
              const displayName = staff.fullName || staff.fullname || staff.name;
              return (
                <option key={staff._id || displayName} value={displayName}>
                  {displayName}
                </option>
              );
            })}
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Nhân viên (Ra)</label>
          <select 
            value={searchExitStaff}
            onChange={(e) => { setSearchExitStaff(e.target.value); setCurrentPage(1); }}
            style={searchStyle}
          >
            <option value="">Tất cả</option>
            {staffOptions.map(staff => {
              const displayName = staff.fullName || staff.fullname || staff.name;
              return (
                <option key={staff._id || displayName} value={displayName}>
                  {displayName}
                </option>
              );
            })}
          </select>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Giờ vào</label>
          <input 
            type="datetime-local" 
            value={entryTime} 
            onChange={(e) => { setEntryTime(e.target.value); setCurrentPage(1); }} 
            style={{ ...searchStyle, padding: "10px 8px" }} 
          />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>Giờ ra</label>
          <input 
            type="datetime-local" 
            value={exitTime} 
            onChange={(e) => { setExitTime(e.target.value); setCurrentPage(1); }} 
            style={{ ...searchStyle, padding: "10px 8px" }} 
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
              <HeaderCell alignCenter>Biển số</HeaderCell>
              <HeaderCell alignCenter>Ảnh</HeaderCell>
              <HeaderCell alignCenter>Loại xe</HeaderCell>
              <HeaderCell alignCenter>Bãi đỗ</HeaderCell>
              <HeaderCell alignCenter>Ô đỗ</HeaderCell>
              <HeaderCell alignCenter>Nhân viên</HeaderCell>
              <HeaderCell alignCenter>Giờ vào</HeaderCell>
              <HeaderCell alignCenter>Giờ ra</HeaderCell>
              <HeaderCell alignCenter>Trạng thái</HeaderCell>
            </tr>
          </thead>
          <tbody>
            {currentData.map((v, index) => (
              <tr key={v._id} style={{ fontWeight: 800 }}>
                <DataCell alignCenter>{(currentPage - 1) * itemsPerPage + index + 1}</DataCell>
                <DataCell alignCenter style={{ fontWeight: 800, color: "var(--color-primary)" }}>{v.vehicleNumber || "Chưa có"}</DataCell>
                <DataCell alignCenter>
                  <LicensePlatePreview size="table" vehicle={v} />
                </DataCell>
                <DataCell alignCenter>{v.vehicleType === "car" ? "Ô TÔ" : "XE MÁY"}</DataCell>
                <DataCell alignCenter>{v.parkingId?.name || "Bãi 1"}</DataCell>
                <DataCell alignCenter>{v.slotId?.slotCode || "-"}</DataCell>
                <DataCell alignCenter>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    <div style={{ color: "var(--color-success)", marginBottom: 4 }}>
                      {v.entryVerifiedBy?.fullName || v.entryVerifiedBy?.name || "-"}
                    </div>
                    <div style={{ color: "#ef4444" }}>
                      {v.exitVerifiedBy?.fullName || v.exitVerifiedBy?.name || "-"}
                    </div>
                  </div>
                </DataCell>
                <DataCell alignCenter>
                  <div style={{ fontSize: 13 }}>
                    {formatTime(v.entryTime)} - {formatDateOnly(v.entryTime)}
                  </div>
                </DataCell>
                <DataCell alignCenter>
                  {v.exitTime ? (
                    <div style={{ fontSize: 13 }}>
                      {formatTime(v.exitTime)} - {formatDateOnly(v.exitTime)}
                    </div>
                  ) : "-"}
                </DataCell>
                <DataCell alignCenter>
                  <span style={{
                    color: v.status === "active" ? "#166534" : "#991b1b",
                    fontSize: 12,
                    textTransform: "uppercase"
                  }}>
                    {v.status === "active" ? "Xe vào" : "Xe ra"}
                  </span>
                </DataCell>
              </tr>
            ))}
            {currentData.length === 0 && (
              <tr>
                <td colSpan={100} style={{ padding: 0 }}>
                  <EmptyTableState>Không tìm thấy dữ liệu lượt xe phù hợp.</EmptyTableState>
                </td>
              </tr>
            )}
          </tbody>
        </PagedTable>
      </Section>
    </div>
  );
};

export default TraCuuXe;
