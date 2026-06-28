import React, { useMemo, useState } from "react";
import { FiCheckCircle, FiPlus, FiSearch, FiXCircle } from "react-icons/fi";
import { adminService } from "../../../infrastructure/api";
import { formatDateInputValue, formatDateTime, formatMoney, getVehicleTypeLabel } from "../utils";

const initialForm = {
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  vehicleNumber: "",
  vehicleType: "twoWheeler",
  brand: "",
  model: "",
  color: "",
  parkingId: "",
  cardCode: "",
  expiredAt: "",
  depositAmount: 0,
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

const MonthlyVehicles = ({ monthlyVehicles, parkingLots, loading, setLoading, showMessage, refreshData }) => {
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");

  const filteredVehicles = useMemo(() => {
    const normalizedSearch = search.trim().toUpperCase();
    if (!normalizedSearch) return monthlyVehicles;

    return monthlyVehicles.filter((card) => {
      const text = [card.cardCode, card.userId?.name, card.userId?.phone, card.vehicleId?.vehicleNumber, card.parkingId?.name]
        .filter(Boolean)
        .join(" ")
        .toUpperCase();
      return text.includes(normalizedSearch);
    });
  }, [monthlyVehicles, search]);

  const activeCount = monthlyVehicles.filter((card) => !card.returnedAt && (!card.expiredAt || new Date(card.expiredAt) >= new Date())).length;
  const expiredCount = monthlyVehicles.length - activeCount;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      await adminService.createMonthlyVehicle({
        ...form,
        vehicleNumber: form.vehicleNumber.trim().toUpperCase(),
        cardCode: form.cardCode.trim().toUpperCase(),
        depositAmount: Number(form.depositAmount || 0),
      });
      setForm(initialForm);
      showMessage("success", "Đã đăng ký xe tháng và cấp thẻ");
      await refreshData();
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Không thể đăng ký xe tháng");
    } finally {
      setLoading(false);
    }
  };

  const markReturned = async (card) => {
    try {
      setLoading(true);
      await adminService.updateMonthlyVehicle(card._id, { returnedAt: new Date().toISOString() });
      showMessage("success", "Đã thu hồi thẻ tháng");
      await refreshData();
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Không thể thu hồi thẻ");
    } finally {
      setLoading(false);
    }
  };

  const extendOneMonth = async (card) => {
    const baseDate = card.expiredAt ? new Date(card.expiredAt) : new Date();
    baseDate.setMonth(baseDate.getMonth() + 1);

    try {
      setLoading(true);
      await adminService.updateMonthlyVehicle(card._id, { expiredAt: baseDate.toISOString() });
      showMessage("success", "Đã gia hạn thẻ thêm 1 tháng");
      await refreshData();
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Không thể gia hạn thẻ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section style={{ display: "grid", gridTemplateColumns: "minmax(320px, 0.72fr) minmax(0, 1.28fr)", gap: 16, alignItems: "start" }}>
      <form onSubmit={handleSubmit} style={{ ...cardStyle, display: "grid", gap: 12 }}>
        <div style={{ display: "grid", gap: 4 }}>
          <p style={{ margin: 0, color: "#1d4ed8", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>Xe tháng</p>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 950 }}>Đăng ký thẻ tháng</h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: 12.5 }}>Khai báo phương tiện, gắn card và nhập tiền cọc.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
          {[
            ["customerName", "Tên khách hàng"],
            ["customerPhone", "Số điện thoại"],
            ["customerEmail", "Email", "email"],
            ["vehicleNumber", "Biển số"],
            ["cardCode", "Mã thẻ RFID"],
            ["expiredAt", "Hạn thẻ", "date"],
            ["depositAmount", "Tiền cọc", "number"],
            ["brand", "Hãng / màu"],
          ].map(([name, label, type]) => (
            <label key={name} style={{ display: "grid", gap: 5, color: "#64748b", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase" }}>
              {label}
              <input
                name={name}
                type={type || "text"}
                value={name === "expiredAt" ? formatDateInputValue(form.expiredAt) : form[name]}
                onChange={handleChange}
                required={["customerName", "customerPhone", "vehicleNumber", "cardCode", "parkingId"].includes(name)}
                placeholder={name === "brand" ? "Honda - Đen" : ""}
                style={inputStyle}
              />
            </label>
          ))}

          <label style={{ display: "grid", gap: 5, color: "#64748b", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase" }}>
            Loại xe
            <select name="vehicleType" value={form.vehicleType} onChange={handleChange} style={inputStyle}>
              <option value="twoWheeler">Xe máy</option>
              <option value="bicycle">Xe đạp</option>
              <option value="fourWheeler">Ô tô</option>
              <option value="heavyVehicle">Xe tải / xe lớn</option>
            </select>
          </label>

          <label style={{ display: "grid", gap: 5, color: "#64748b", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase" }}>
            Bãi áp dụng
            <select name="parkingId" value={form.parkingId} onChange={handleChange} required style={inputStyle}>
              <option value="">Chọn bãi</option>
              {parkingLots.map((parking) => (
                <option key={parking._id} value={parking._id}>
                  {parking.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button type="submit" disabled={loading || parkingLots.length === 0} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, width: "fit-content", padding: "10px 14px", border: 0, borderRadius: 10, background: "#1d4ed8", color: "#ffffff", cursor: loading || parkingLots.length === 0 ? "not-allowed" : "pointer", fontWeight: 800, opacity: loading || parkingLots.length === 0 ? 0.72 : 1, boxShadow: "0 8px 18px rgba(29, 78, 216, 0.18)" }}>
          <FiPlus />
          <span>Cấp thẻ tháng</span>
        </button>
      </form>

      <div style={{ ...cardStyle, display: "grid", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "grid", gap: 4 }}>
            <p style={{ margin: 0, color: "#1d4ed8", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>Quản lý xe tháng</p>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 950 }}>Danh sách thẻ tháng</h2>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 10px", border: "1px solid #d7dee8", borderRadius: 999, background: "#ffffff", fontSize: 12.5, fontWeight: 800 }}><FiCheckCircle /> {activeCount} còn hiệu lực</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 10px", border: "1px solid #d7dee8", borderRadius: 999, background: "#ffffff", fontSize: 12.5, fontWeight: 800 }}><FiXCircle /> {expiredCount} hết hạn/thu hồi</span>
          </div>
        </div>

        <label style={{ position: "relative", display: "flex", alignItems: "center", width: "100%", minWidth: 0 }}>
          <FiSearch style={{ position: "absolute", left: 11, color: "#64748b" }} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm biển số, mã thẻ, tên khách..."
            style={{ width: "100%", minHeight: 40, padding: "9px 10px 9px 34px", border: "1px solid #cfd8e3", borderRadius: 10, background: "#ffffff", font: "inherit", fontSize: 12.5 }}
          />
        </label>

        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1.2fr 1fr 1fr 1fr 1.3fr", gap: 10, alignItems: "center", padding: "0 10px 6px", color: "#64748b", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase" }}>
            <span style={{ textAlign: "center" }}>Khách hàng</span>
            <span style={{ textAlign: "center" }}>Xe</span>
            <span style={{ textAlign: "center" }}>Thẻ</span>
            <span style={{ textAlign: "center" }}>Bãi</span>
            <span style={{ textAlign: "center" }}>Hạn</span>
            <span style={{ textAlign: "center" }}>Thao tác</span>
          </div>

          {filteredVehicles.map((card) => (
            <div key={card._id} style={{ display: "grid", gridTemplateColumns: "1.2fr 1.2fr 1fr 1fr 1fr 1.3fr", gap: 10, alignItems: "center", padding: 12, border: "1px solid #d7dee8", borderRadius: 14, background: "#ffffff", fontSize: 12.5 }}>
              <strong style={{ textAlign: "center" }}>{card.userId?.name || "-"}</strong>
              <span style={{ textAlign: "center" }}>
                {card.vehicleId?.vehicleNumber || "-"}
                <small style={{ display: "block", color: "#64748b" }}>{getVehicleTypeLabel(card.vehicleId?.vehicleType)}</small>
              </span>
              <span style={{ textAlign: "center" }}>
                {card.cardCode}
                <small style={{ display: "block", color: "#64748b" }}>Cọc {formatMoney(card.depositAmount)}</small>
              </span>
              <span style={{ textAlign: "center" }}>{card.parkingId?.name || "-"}</span>
              <span style={{ textAlign: "center" }}>{formatDateTime(card.expiredAt)}</span>
              <span style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                <button onClick={() => extendOneMonth(card)} type="button" style={{ padding: "8px 10px", border: "1px solid #cfd8e3", borderRadius: 10, background: "#ffffff", color: "#1d4ed8", cursor: "pointer", fontSize: 12.5, fontWeight: 800 }}>
                  Gia hạn
                </button>
                <button onClick={() => markReturned(card)} type="button" style={{ padding: "8px 10px", border: "1px solid #cfd8e3", borderRadius: 10, background: "#fff1f2", color: "#e11d48", cursor: "pointer", fontSize: 12.5, fontWeight: 800 }}>
                  Thu hồi
                </button>
              </span>
            </div>
          ))}

          {filteredVehicles.length === 0 && (
            <div style={{ display: "grid", minHeight: 180, placeItems: "center", padding: 18, border: "1px dashed #cbd5e1", borderRadius: 14, background: "#f8fafc", color: "#64748b", fontWeight: 800, textAlign: "center" }}>
              Chưa có thẻ tháng phù hợp
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default MonthlyVehicles;
