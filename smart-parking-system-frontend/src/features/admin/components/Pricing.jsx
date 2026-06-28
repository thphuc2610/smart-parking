import React, { useMemo, useState } from "react";
import { FiCheckCircle, FiDollarSign, FiPlay } from "react-icons/fi";
import { parkingService } from "../../../infrastructure/api";
import { formatMoney } from "../utils";

const defaultFormula = {
  vehicleType: "twoWheeler",
  normalRate: 3000,
  nightRate: 8000,
  freeMinutes: 0,
  monthlyPrice: 0,
  startHour: 7,
  endHour: 19,
  collectBeforeEntry: false,
  captureSubCamera: false,
};

const vehicleOptions = [
  ["twoWheeler", "Xe máy"],
  ["bicycle", "Xe đạp"],
  ["fourWheeler", "Ô tô"],
  ["heavyVehicle", "Xe tải / xe lớn"],
];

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

const Pricing = ({ loading, parkingLots, setLoading, showMessage, refreshData }) => {
  const [selectedParkingId, setSelectedParkingId] = useState(parkingLots[0]?._id || "");
  const [formula, setFormula] = useState(defaultFormula);
  const [testHours, setTestHours] = useState(3);

  const selectedParking = useMemo(() => parkingLots.find((parking) => parking._id === selectedParkingId), [parkingLots, selectedParkingId]);

  const testPrice = useMemo(() => {
    const hours = Math.max(Number(testHours || 0), 0);
    if (!hours) return 0;
    const dayHours = Math.min(hours, Math.max(Number(formula.endHour) - Number(formula.startHour), 0));
    const nightHours = Math.max(hours - dayHours, 0);
    return dayHours * Number(formula.normalRate || 0) + nightHours * Number(formula.nightRate || 0);
  }, [formula.endHour, formula.nightRate, formula.normalRate, formula.startHour, testHours]);

  const updateFormula = (event) => {
    const { name, type, checked, value } = event.target;
    setFormula((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const saveFormula = async () => {
    if (!selectedParkingId) {
      showMessage("error", "Vui lòng chọn bãi cần cài đặt giá");
      return;
    }

    try {
      setLoading(true);
      await parkingService.updateParking(selectedParkingId, {
        hourlyRate: Number(formula.normalRate || 0),
        ratesByType: {
          ...(selectedParking?.ratesByType || {}),
          [formula.vehicleType]: Number(formula.normalRate || 0),
        },
        lotPriceMethod: "time_range_formula",
        notes: `Giá thường ${formula.normalRate}, giá đêm ${formula.nightRate}, giờ ${formula.startHour}-${formula.endHour}`,
      });
      showMessage("success", "Đã lưu công thức tính giá vé");
      await refreshData();
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Không thể lưu công thức giá");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 4px" }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Cấu hình Bảng giá</h2>
        <button
          onClick={saveFormula}
          disabled={loading}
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
          <FiCheckCircle /> Lưu cấu hình
        </button>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(240px, 0.6fr) minmax(0, 1.4fr)", gap: 16, alignItems: "start" }}>
        <aside style={{ display: "grid", gap: 12, padding: 20, background: "#fff", borderRadius: 14, border: "1px solid var(--color-border)" }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase", marginBottom: 4 }}>Chọn loại xe</div>
          {vehicleOptions.map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFormula((current) => ({ ...current, vehicleType: value }))}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 16px",
                border: "1px solid",
                borderColor: formula.vehicleType === value ? "var(--color-primary)" : "var(--color-border)",
                borderRadius: 10,
                background: "#fff",
                color: formula.vehicleType === value ? "var(--color-primary)" : "var(--color-text)",
                cursor: "pointer",
                fontWeight: 800,
                fontSize: 13,
                transition: "all 0.2s"
              }}
            >
              <span>{label}</span>
              {formula.vehicleType === value && <FiCheckCircle />}
            </button>
          ))}
        </aside>

        <div style={{ display: "grid", gap: 16, padding: 20, background: "#fff", borderRadius: 14, border: "1px solid var(--color-border)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
            <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
              Bãi đỗ áp dụng
              <select value={selectedParkingId} onChange={(e) => setSelectedParkingId(e.target.value)} style={inputStyle}>
                {parkingLots.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
              Công thức đang sửa
              <input value={vehicleOptions.find(([v]) => v === formula.vehicleType)?.[1]} readOnly style={{ ...inputStyle, background: "#f8fafc" }} />
            </label>
            
            {[
              ["startHour", "Giờ bắt đầu ngày"],
              ["endHour", "Giờ kết thúc ngày"],
              ["normalRate", "Giá vé ngày"],
              ["nightRate", "Giá vé đêm"],
              ["freeMinutes", "Miễn phí (phút)"],
              ["monthlyPrice", "Giá vé tháng"],
            ].map(([name, label]) => (
              <label key={name} style={{ display: "grid", gap: 6, fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                {label}
                <input name={name} type="number" value={formula[name]} onChange={updateFormula} style={inputStyle} />
              </label>
            ))}
          </div>

          <div style={{ display: "flex", gap: 16, borderTop: "1px solid #f1f5f9", paddingTop: 16 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              <input type="checkbox" name="collectBeforeEntry" checked={formula.collectBeforeEntry} onChange={updateFormula} />
              Thu tiền trước khi vào
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              <input type="checkbox" name="captureSubCamera" checked={formula.captureSubCamera} onChange={updateFormula} />
              Chụp ảnh camera phụ
            </label>
          </div>

          <div style={{ background: "#f8fafc", padding: 16, borderRadius: 12, border: "1px solid var(--color-border)", display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 13, fontWeight: 800, color: "var(--color-primary)" }}>Tính thử giá vé</span>
              <span style={{ fontSize: 18, fontWeight: 800 }}>{formatMoney(testPrice)}</span>
            </div>
            <input type="range" min="1" max="24" value={testHours} onChange={(e) => setTestHours(e.target.value)} style={{ width: "100%", cursor: "pointer" }} />
            <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>Ước tính cho {testHours} giờ đỗ xe liên tục</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
