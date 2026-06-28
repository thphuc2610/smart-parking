import React, { useEffect, useState, useMemo } from "react";
import { FiCheckCircle, FiAlertCircle, FiSettings, FiRefreshCw, FiSearch, FiLayers } from "react-icons/fi";
import { parkingService } from "../../../infrastructure/api";
import DataTable from "../components/DataTable";

const statusColors = {
  available: {
    bg: "#ecfdf5",
    text: "#059669",
    border: "#10b981",
    label: "Trống",
    icon: <FiCheckCircle />
  },
  occupied: {
    bg: "#fef2f2",
    text: "#dc2626",
    border: "#ef4444",
    label: "Đang đỗ",
    icon: <FiAlertCircle />
  },
  reserved: {
    bg: "#fffbeb",
    text: "#d97706",
    border: "#f59e0b",
    label: "Đã đặt",
    icon: <FiRefreshCw />
  },
  maintenance: {
    bg: "#f8fafc",
    text: "#475569",
    border: "#64748b",
    label: "Bảo trì",
    icon: <FiSettings />
  }
};

const SlotManagement = ({ parkingLots, showMessage, refreshData }) => {
  const [selectedParkingId, setSelectedParkingId] = useState("");
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const selectedParking = useMemo(
    () => parkingLots.find(p => p._id === selectedParkingId) || parkingLots[0],
    [parkingLots, selectedParkingId]
  );

  useEffect(() => {
    if (!selectedParkingId && parkingLots[0]?._id) {
      setSelectedParkingId(parkingLots[0]._id);
    }
  }, [parkingLots, selectedParkingId]);

  const loadSlots = async () => {
    if (!selectedParking?._id) return;
    try {
      setLoading(true);
      const res = await parkingService.getSlotsByType(selectedParking._id);
      setSlots(res.data?.data?.slots || []);
    } catch (err) {
      showMessage("error", "Không thể tải danh sách vị trí đỗ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlots();
  }, [selectedParking?._id]);

  const filteredSlots = useMemo(() => {
    return slots
      .filter(slot => {
        const matchStatus = filterStatus === "all" || slot.status === filterStatus;
        const matchSearch = slot.slotNumber.toLowerCase().includes(searchQuery.toLowerCase());
        return matchStatus && matchSearch;
      })
      .sort((a, b) => a.slotNumber.localeCompare(b.slotNumber, undefined, { numeric: true, sensitivity: 'base' }));
  }, [slots, filterStatus, searchQuery]);

  const pagedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredSlots.slice(start, start + pageSize);
  }, [filteredSlots, page]);

  const handleStatusChange = async (slotId, newStatus) => {
    try {
      await parkingService.updateSlotStatus(selectedParking._id, slotId, { status: newStatus });
      showMessage("success", "Đã cập nhật trạng thái vị trí");
      loadSlots();
      refreshData();
    } catch (err) {
      showMessage("error", "Lỗi khi cập nhật trạng thái");
    }
  };

  const columns = [
    { header: "STT", align: "center", width: 40, render: (_, index) => <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 800 }}>{index}</span> },
    { header: "Mã vị trí", align: "center", render: (s) => <span style={{ fontSize: 16, fontWeight: 800, color: "#1e293b" }}>{s.slotNumber}</span> },
    { 
      header: "Loại xe", 
      align: "center",
      render: (s) => (
        <span style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", color: "#64748b", background: "#f1f5f9", padding: "4px 8px", borderRadius: 6 }}>
          {s.slotType}
        </span>
      )
    },
    {
      header: "Trạng thái",
      align: "center",
      render: (slot) => {
        const style = statusColors[slot.status] || statusColors.available;
        return (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 20, background: style.bg, color: style.text, fontSize: 11, fontWeight: 800 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: style.text }}></span>
            {style.label}
          </div>
        );
      }
    },
    {
      header: "Cập nhật trạng thái",
      align: "center",
      render: (slot) => (
        <select 
          value={slot.status} 
          onChange={(e) => handleStatusChange(slot._id, e.target.value)}
          style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 11, fontWeight: 800, cursor: "pointer", background: "#fff" }}
        >
          {Object.keys(statusColors).map(s => <option key={s} value={s}>{statusColors[s].label}</option>)}
        </select>
      )
    }
  ];

  const capacityData = useMemo(() => {
    if (!selectedParking) return null;
    return {
      total: selectedParking.totalSlots || 0,
      twoWheeler: selectedParking.slotsByType?.twoWheeler || 0,
      fourWheeler: selectedParking.slotsByType?.fourWheeler || 0,
    };
  }, [selectedParking]);

  const statsData = useMemo(() => {
    const total = slots.length;
    const available = slots.filter(s => s.status === "available").length;
    const occupied = slots.filter(s => s.status === "occupied").length;
    const reserved = slots.filter(s => s.status === "reserved").length;
    const maintenance = slots.filter(s => s.status === "maintenance").length;
    return [
      { id: "all", label: "Tổng số vị trí", value: total, color: "var(--color-primary)" },
      { id: "available", label: "Vị trí còn trống", value: available, color: "#10b981" },
      { id: "occupied", label: "Đang có xe đỗ", value: occupied, color: "#ef4444" },
      { id: "reserved", label: "Đã đặt trước", value: reserved, color: "#f59e0b" },
      { id: "maintenance", label: "Đang bảo trì", value: maintenance, color: "#64748b" },
    ];
  }, [slots]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, animation: "fadeIn 0.4s ease-out" }}>
      <h2 style={{ margin: "0 0 4px 4px", fontSize: 20, fontWeight: 800 }}>QUẢN LÝ Ô ĐỖ</h2>


      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 16
      }}>
        {statsData.map((stat, i) => (
          <div 
            key={i} 
            onClick={() => { setFilterStatus(stat.id); setPage(1); }}
            style={{
              background: "#fff",
              padding: "16px",
              borderRadius: 14,
              border: "1px solid var(--color-border)",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
              cursor: "pointer",
              transition: "transform 0.2s, border-color 0.2s",
              borderColor: filterStatus === stat.id ? stat.color : "var(--color-border)",
              transform: filterStatus === stat.id ? "translateY(-2px)" : "none"
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.02em" }}>{stat.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <header style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        gap: 12,
        padding: "0 4px"
      }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flex: 1 }}>
          <div style={{ position: "relative", width: 160 }}>
            <FiSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
            <input
              type="text"
              placeholder="Mã số slot..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              style={{
                width: "100%",
                padding: "8px 12px 8px 32px",
                border: "1px solid var(--color-border)",
                borderRadius: 10,
                fontSize: 13,
                background: "#fff"
              }}
            />
          </div>

          <select
            value={selectedParkingId}
            onChange={(e) => { setSelectedParkingId(e.target.value); setPage(1); }}
            style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid var(--color-border)", background: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}
          >
            {parkingLots.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>
      </header>

      <DataTable 
        columns={columns} 
        data={pagedData} 
        loading={loading}
        pagination={{
          page,
          pageSize,
          setPage,
          total: filteredSlots.length
        }}
      />
    </div>
  );
};

export default SlotManagement;
