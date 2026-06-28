import React, { useState, useEffect, useMemo } from "react";
import { FiCpu } from "react-icons/fi";
import { deviceService } from "../../../infrastructure/api";
import DataTable from "./DataTable";

const initialDeviceForm = {
  name: "",
  code: "",
  type: "camera",
  parkingId: "",
  locationLabel: "",
  status: "offline",
  ipAddress: "",
};

const deviceTypeLabels = {
  camera: "Camera",
  led: "LED",
  barrier: "Barrier",
  sensor: "Cảm biến",
};

const inputStyle = {
  minHeight: 40,
  padding: "9px 11px",
  border: "1px solid #cfd8e3",
  borderRadius: 10,
  background: "#ffffff",
  color: "#0f172a",
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 500,
};

const Device = ({ devices = [], parkingLots, deviceSummary, loading, setLoading, showMessage, refreshData }) => {
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [form, setForm] = useState(initialDeviceForm);
  const [showForm, setShowForm] = useState(false);
  const [popupError, setPopupError] = useState("");
  const [streamData, setStreamData] = useState({});
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const fetchStreamStatus = async () => {
    try {
      const res = await deviceService.getStreamStatus();
      const statusMap = {};
      if (res.data?.data) {
        res.data.data.forEach(item => {
          statusMap[item.deviceId] = item;
        });
      }
      setStreamData(statusMap);
    } catch (e) {
      console.error("Lỗi lấy trạng thái luồng:", e);
    }
  };

  useEffect(() => {
    fetchStreamStatus();
    const interval = setInterval(() => {
      if (refreshData) {
        refreshData();
        fetchStreamStatus();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [refreshData]);

  const filtered = useMemo(() => {
    return devices.filter(d => {
      const matchesFilter = filter === "all" || d.status === filter || d.type === filter;
      const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || d.code.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [devices, filter, searchTerm]);

  const pagedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const stats = [
    { id: "all", label: "Tổng thiết bị", value: deviceSummary.total, color: "var(--color-primary)" },
    { id: "online", label: "Đang hoạt động", value: deviceSummary.online, color: "var(--color-success)" },
    { id: "offline", label: "Ngoại tuyến", value: deviceSummary.offline, color: "var(--color-danger)" },
    { id: "maintenance", label: "Đang bảo trì", value: deviceSummary.maintenance, color: "#64748b" },
  ];

  const handleStatClick = (statId) => {
    setFilter(statId);
    setPage(1);
  };

  const handleCommand = async (device, command) => {
    try {
      setLoading(true);
      const res = await deviceService.sendCommand(device._id, command);
      showMessage("success", res.data?.message || `Đã gửi lệnh ${command} tới ${device.name}`);
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Lệnh không thực hiện được");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: "STT", align: "center", width: 40, render: (_, index) => <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 800 }}>{index}</span> },
    {
      header: "Mã thiết bị",
      align: "center",
      render: (device) => (
        <code
          onClick={() => {
            const el = document.createElement('textarea');
            el.value = device.code;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            alert("Đã copy Mã thiết bị: " + device.code);
          }}
          style={{
            fontSize: 11,
            color: "var(--color-primary)",
            cursor: "pointer",
            background: "#f1f5f9",
            padding: "4px 8px",
            borderRadius: 6,
            fontWeight: 800,
            border: "1px dashed #cbd5e1",
            userSelect: "all"
          }}
          title="Click để copy"
        >
          {device.code}
        </code>
      )
    },
    {
      header: "Tên TB",
      align: "center",
      render: (device) => (
        <span style={{ fontSize: 13, color: "var(--color-text)" }}>{device.name}</span>
      )
    },
    {
      header: "Vị trí",
      align: "center",
      render: (device) => <span style={{ fontSize: 13, color: "#64748b" }}>{device.locationLabel || "---"}</span>
    },
    { 
      header: "IP", 
      align: "center", 
      render: (d) => <span style={{ fontSize: 13, color: "#64748b" }}>{d.ipAddress || "---"}</span> 
    },
    {
      header: "Loại",
      align: "center",
      render: (device) => (
        <span style={{ padding: "4px 8px", borderRadius: 6, fontSize: 10, background: "#f1f5f9", color: "#475569", textTransform: "uppercase" }}>
          {deviceTypeLabels[device.type]}
        </span>
      )
    },
    {
      header: "Hoạt động gần nhất",
      align: "center",
      render: (d) => (
        <span style={{ fontSize: 13, color: "#64748b" }}>
          {d.status === "online" ? "---" : (d.lastSeenAt ? new Date(d.lastSeenAt).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit', day: '2-digit', month: '2-digit' }) : "---")}
        </span>
      )
    },
    {
      header: "Trạng thái",
      align: "center",
      render: (device) => {
        let label = "Chưa rõ";
        let color = "#64748b";
        switch (device.status) {
          case "online": label = "Đang hoạt động"; color = "#16a34a"; break;
          case "offline": label = "Ngoại tuyến"; color = "#dc2626"; break;
          case "error": label = "Lỗi tín hiệu"; color = "#f59e0b"; break;
          case "maintenance": label = "Đang bảo trì"; color = "#475569"; break;
          default: label = device.status; break;
        }

        return (
          <span style={{ fontSize: 12, fontWeight: 800, color: color }}>
            {label}
          </span>
        );
      }
    },
    {
      header: "Bãi xe",
      align: "center",
      render: (device) => {
        const parkingName = device.parkingId?.name || parkingLots.find(p => p._id === (device.parkingId?._id || device.parkingId))?.name || "---";
        return <span style={{ fontSize: 13, color: "#475569" }}>{parkingName}</span>;
      }
    }
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "0 0 4px 4px" }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>QUẢN LÝ THIẾT BỊ</h2>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
        {stats.map((stat, i) => (
          <div
            key={i}
            onClick={() => handleStatClick(stat.id)}
            style={{
              background: "#fff",
              padding: "16px",
              borderRadius: 14,
              border: "1px solid var(--color-border)",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
              cursor: "pointer",
              transition: "transform 0.2s, border-color 0.2s",
              borderColor: filter === stat.id ? stat.color : "var(--color-border)",
              transform: filter === stat.id ? "translateY(-2px)" : "none"
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.02em" }}>{stat.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "0 4px" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flex: 1 }}>
          <div style={{ position: "relative", width: 160 }}>
            <FiCpu style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
            <input type="text" placeholder="Tìm thiết bị..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: "100%", padding: "8px 12px 8px 32px", border: "1px solid var(--color-border)", borderRadius: 10, fontSize: 13, background: "#fff" }} />
          </div>
          <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }} style={{ padding: "8px 12px", border: "1px solid var(--color-border)", borderRadius: 10, fontSize: 13, color: "#475569", background: "#fff", cursor: "pointer" }}>
            <option value="all">Tất cả loại</option>
            <option value="camera">Camera</option>
            <option value="led">LED</option>
            <option value="barrier">Barrier</option>
            <option value="sensor">Cảm biến</option>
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
          total: filtered.length
        }}
      />
    </div>
  );
};

export default Device;
