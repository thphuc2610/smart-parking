import React, { useEffect, useMemo, useState } from "react";
import { FiMapPin, FiPlus, FiUsers } from "react-icons/fi";
import { parkingService } from "../../../infrastructure/api";
import { formatMoney } from "../utils";
import DataTable from "./DataTable";

const initialParkingForm = {
  name: "",
  address: "",
  city: "",
  latitude: "21.0285",
  longitude: "105.8542",
  totalSlots: "5000",
  bicycleSlots: "0",
  twoWheelerSlots: "3500",
  fourWheelerSlots: "1500",
  heavyVehicleSlots: "0",
  hourlyRate: "10000",
};

const inputStyle = {
  minHeight: 40,
  padding: "9px 11px",
  border: "1px solid #cfd8e3",
  borderRadius: 10,
  background: "#ffffff",
  color: "#0f172a",
  font: "inherit",
  fontSize: 12.5,
};

const cardStyle = {
  padding: 14,
  border: "1px solid #d7dee8",
  borderRadius: 16,
  background: "linear-gradient(180deg, #ffffff, #f7faff)",
  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.05)",
};

const slotStatusOptions = [
  ["", "Tat ca"],
  ["available", "Con trong"],
  ["occupied", "Dang co xe"],
  ["reserved", "Da dat"],
  ["maintenance", "Bao tri"],
];

const slotTypeOptions = [
  ["", "Tat ca loai xe"],
  ["car", "O to"],
  ["motorbike", "Xe may"],
  ["bicycle", "Xe dap"],
  ["fourWheeler", "O to con"],
  ["heavyVehicle", "Xe lon"],
  ["twoWheeler", "Xe 2 banh"],
  ["threeWheeler", "Xe 3 banh"],
];

const slotStatusMeta = {
  available: { label: "Con trong", color: "#166534", background: "#dcfce7" },
  occupied: { label: "Dang co xe", color: "#991b1b", background: "#fee2e2" },
  reserved: { label: "Da dat", color: "#92400e", background: "#fef3c7" },
  maintenance: { label: "Bao tri", color: "#334155", background: "#e2e8f0" },
};

const ParkingLot = ({ parkingLots = [], parkingPerformance = [], loading, setLoading, showMessage, refreshData }) => {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialParkingForm);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const overview = useMemo(() => {
    const totalSlots = parkingLots.reduce((sum, p) => sum + Number(p.totalSlots || 0), 0);
    const totalRevenue = parkingPerformance.reduce((sum, item) => sum + Number(item.revenue || 0), 0);
    const occupancy = parkingPerformance.length
      ? Math.round(parkingPerformance.reduce((sum, item) => sum + Number(item.occupancyRate || 0), 0) / parkingPerformance.length)
      : 0;
    return [
      { id: "slots", label: "Tổng sức chứa", value: totalSlots.toLocaleString(), color: "var(--color-primary)" },
      { id: "revenue", label: "Tổng doanh thu", value: formatMoney(totalRevenue), color: "var(--color-success)" },
      { id: "occupancy", label: "Tỷ lệ lấp đầy", value: `${occupancy}%`, color: "#6366f1" },
      { id: "count", label: "Số lượng bãi", value: parkingLots.length, color: "#f59e0b" },
    ];
  }, [parkingLots, parkingPerformance]);

  const pagedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return parkingLots.slice(start, start + pageSize);
  }, [parkingLots, page]);

  const columns = [
    { header: "STT", align: "center", width: 40, render: (_, index) => <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 800 }}>{index}</span> },
    { 
      header: "Tên bãi đỗ", 
      render: (p) => (
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: "var(--color-text)" }}>{p.name}</div>
          <div style={{ fontSize: 11, color: "#64748b", fontWeight: 800, display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
            <FiMapPin size={10} /> {p.city}
          </div>
        </div>
      )
    },
    { header: "Địa chỉ", key: "address", render: (p) => <span style={{ fontSize: 12, color: "#64748b" }}>{p.address}</span> },
    { header: "Giá / Giờ", align: "center", render: (p) => <span style={{ fontWeight: 800, color: "var(--color-primary)" }}>{formatMoney(p.hourlyRate)}</span> },
    { header: "Sức chứa", align: "center", render: (p) => <span style={{ fontWeight: 800 }}>{p.totalSlots}</span> },
    { 
      header: "Còn trống", 
      align: "center", 
      render: (p) => {
        const perf = parkingPerformance.find(item => item.parkingId === p._id);
        return <span style={{ fontWeight: 800, color: "#166534" }}>{perf?.availableSlots || 0}</span>;
      }
    },
    {
      header: "Hiệu suất",
      align: "center",
      width: 120,
      render: (p) => {
        const perf = parkingPerformance.find(item => item.parkingId === p._id);
        const rate = perf?.occupancyRate || 0;
        return (
          <div style={{ width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 800, marginBottom: 4 }}>
              <span>{rate}%</span>
            </div>
            <div style={{ height: 4, background: "#f1f5f9", borderRadius: 4, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${rate}%`, background: rate > 80 ? "#ef4444" : "var(--color-primary)", borderRadius: 4 }} />
            </div>
          </div>
        );
      }
    },
    {
      header: "Thao tác",
      align: "center",
      render: (p) => (
        <button style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800, borderRadius: 6, border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer" }}>Cấu hình</button>
      )
    }
  ];

  const handleCreateParking = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      await parkingService.createParking({
        ...form,
        name: form.name.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        totalSlots: Number(form.totalSlots),
        hourlyRate: Number(form.hourlyRate),
        slotsByType: {
          bicycle: Number(form.bicycleSlots || 0),
          twoWheeler: Number(form.twoWheelerSlots || 0),
          fourWheeler: Number(form.fourWheelerSlots || 0),
          heavyVehicle: Number(form.heavyVehicleSlots || 0),
        },
      });
      setForm(initialParkingForm);
      setShowForm(false);
      showMessage("success", "Đã tạo bãi đỗ mới");
      await refreshData();
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Không thể tạo bãi đỗ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
      <h2 style={{ margin: "0 0 4px 4px", fontSize: 20, fontWeight: 800 }}>Quản lý Bãi đỗ</h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 16
      }}>
        {overview.map((stat, i) => (
          <div key={i} style={{
            background: "#fff",
            padding: "16px",
            borderRadius: 14,
            border: "1px solid var(--color-border)",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)"
          }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.02em" }}>{stat.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <header style={{ display: "flex", justifyContent: "flex-end", padding: "0 4px" }}>
        <button
          onClick={() => setShowForm(!showForm)}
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
            boxShadow: "0 4px 12px rgba(29, 78, 216, 0.15)"
          }}
        >
          <FiPlus /> {showForm ? "Đóng form" : "Thêm bãi đỗ"}
        </button>
      </header>

      {showForm && (
        <form onSubmit={handleCreateParking} style={{
          background: "#fff",
          padding: 20,
          borderRadius: 14,
          border: "1px solid var(--color-border)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          animation: "fadeIn 0.3s ease-out"
        }}>
          <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
            Tên bãi
            <input style={inputStyle} value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="VD: Bãi đỗ A" required />
          </label>
          <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
            Thành phố
            <input style={inputStyle} value={form.city} onChange={(e) => setForm({...form, city: e.target.value})} placeholder="VD: Hà Nội" required />
          </label>
          <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase", gridColumn: "span 2" }}>
            Địa chỉ chi tiết
            <input style={inputStyle} value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} placeholder="VD: 123 Đường Láng..." required />
          </label>
          <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
            Tổng slot
            <input type="number" style={inputStyle} value={form.totalSlots} onChange={(e) => setForm({...form, totalSlots: e.target.value})} required />
          </label>
          <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
            Giá/giờ
            <input type="number" style={inputStyle} value={form.hourlyRate} onChange={(e) => setForm({...form, hourlyRate: e.target.value})} required />
          </label>
          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 10 }}>
            <button type="button" onClick={() => setShowForm(false)} style={{ padding: "10px 24px", borderRadius: 10, background: "#f1f5f9", border: "none", fontWeight: 800, cursor: "pointer" }}>Hủy</button>
            <button type="submit" style={{ padding: "10px 24px", borderRadius: 10, background: "var(--color-primary)", border: "none", color: "#fff", fontWeight: 800, cursor: "pointer" }}>Tạo bãi đỗ</button>
          </div>
        </form>
      )}

      <DataTable 
        columns={columns} 
        data={pagedData} 
        loading={loading}
        pagination={{
          page,
          pageSize,
          setPage,
          total: parkingLots.length
        }}
      />
    </div>
  );
};

export default ParkingLot;
