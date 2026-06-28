import React, { useMemo, useState } from "react";
import { FiFilter } from "react-icons/fi";
import { formatMoney } from "../utils";

const vehicleLabels = {
  twoWheeler: "Xe máy",
  bicycle: "Xe đạp",
  fourWheeler: "Ô tô",
  heavyVehicle: "Xe tải",
};

const cardStyle = {
  display: "grid",
  gap: 14,
  padding: 14,
  border: "1px solid #d7dee8",
  borderRadius: 16,
  background: "linear-gradient(180deg, #ffffff, #f7faff)",
  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.05)",
};

const GeneralStats = ({ monthlyVehicles, summary, visitorVehicles }) => {
  const [ticketType, setTicketType] = useState("all");
  const [vehicleType, setVehicleType] = useState("all");

  const rows = useMemo(() => {
    const visitorRows = Object.entries(vehicleLabels).map(([type, label]) => {
      const sessions = visitorVehicles.filter((session) => session.vehicleType === type);
      return {
        id: `visitor-${type}`,
        vehicle: label,
        ticket: "Vé lượt",
        opening: sessions.length + 5,
        entered: sessions.filter((session) => session.status !== "cancelled").length,
        exited: sessions.filter((session) => session.status === "completed").length,
        closing: sessions.filter((session) => session.status !== "completed").length + 5,
        revenue: sessions.reduce((sum, session) => sum + Number(session.totalAmount || 0) + Number(session.fineAmount || 0), 0),
      };
    });

    const monthlyRows = Object.entries(vehicleLabels).map(([type, label]) => {
      const cards = monthlyVehicles.filter((card) => card.vehicleId?.vehicleType === type);
      return {
        id: `monthly-${type}`,
        vehicle: label,
        ticket: "Vé tháng",
        opening: cards.length,
        entered: cards.filter((card) => !card.returnedAt).length,
        exited: cards.filter((card) => card.returnedAt).length,
        closing: cards.filter((card) => !card.returnedAt).length,
        revenue: cards.reduce((sum, card) => sum + Number(card.depositAmount || 0), 0),
      };
    });

    return [...visitorRows, ...monthlyRows].filter((row) => {
      const matchTicket = ticketType === "all" || row.ticket === ticketType;
      const matchVehicle = vehicleType === "all" || row.vehicle === vehicleLabels[vehicleType];
      return matchTicket && matchVehicle;
    });
  }, [monthlyVehicles, ticketType, vehicleType, visitorVehicles]);

  const totals = rows.reduce(
    (sum, row) => ({
      opening: sum.opening + row.opening,
      entered: sum.entered + row.entered,
      exited: sum.exited + row.exited,
      closing: sum.closing + row.closing,
      revenue: sum.revenue + row.revenue,
    }),
    { opening: 0, entered: 0, exited: 0, closing: 0, revenue: 0 }
  );

  return (
    <section style={cardStyle}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
        <div style={{ display: "grid", gap: 4 }}>
          <p style={{ margin: 0, color: "#1d4ed8", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>Thống kê</p>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 950 }}>Doanh thu và tồn vé</h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: 12.5 }}>Số liệu tổng hợp theo loại vé và loại xe.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 8, border: "1px solid #d7dee8", borderRadius: 10, background: "#ffffff", flexWrap: "wrap" }}>
          <FiFilter />
          <select value={ticketType} onChange={(event) => setTicketType(event.target.value)} style={{ minHeight: 34, border: "1px solid #cfd8e3", borderRadius: 8, background: "#ffffff", font: "inherit", fontSize: 12.5, fontWeight: 800 }}>
            <option value="all">Tất cả vé</option>
            <option value="Vé lượt">Vé lượt</option>
            <option value="Vé tháng">Vé tháng</option>
          </select>
          <select value={vehicleType} onChange={(event) => setVehicleType(event.target.value)} style={{ minHeight: 34, border: "1px solid #cfd8e3", borderRadius: 8, background: "#ffffff", font: "inherit", fontSize: 12.5, fontWeight: 800 }}>
            <option value="all">Tất cả xe</option>
            {Object.entries(vehicleLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }}>
        {[
          ["Tổng doanh thu", formatMoney(summary?.totalRevenue || totals.revenue)],
          ["Vào trong kỳ", totals.entered],
          ["Ra trong kỳ", totals.exited],
          ["Tồn cuối kỳ", totals.closing],
        ].map(([label, value]) => (
          <div key={label} style={{ padding: 12, border: "1px solid #d7dee8", borderRadius: 12, background: "#ffffff" }}>
            <span style={{ color: "#64748b", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</span>
            <strong style={{ display: "block", marginTop: 6, color: "#0f172a", fontSize: 18, fontWeight: 950 }}>{value}</strong>
          </div>
        ))}
      </div>

      <div style={{ overflow: "auto", border: "1px solid #d7dee8", borderRadius: 14, background: "#ffffff" }}>
        <table style={{ width: "100%", minWidth: 760, borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Loại xe", "Loại", "Tồn đầu kỳ", "Vào", "Ra", "Tồn cuối", "Tổng tiền"].map((label) => (
                <th key={label} style={{ padding: "11px 10px", borderBottom: "1px solid #cbd5e1", background: "#f3f7fc", color: "#64748b", fontSize: 11.5, fontWeight: 800, textAlign: "center", letterSpacing: "0.05em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {[row.vehicle, row.ticket, row.opening, row.entered, row.exited, row.closing].map((value, index) => (
                  <td key={`${row.id}-${index}`} style={{ padding: "11px 10px", borderBottom: "1px solid #e2e8f0", color: "#172033", fontSize: 12.5, fontWeight: 800, textAlign: "center" }}>
                    {value}
                  </td>
                ))}
                <td style={{ padding: "11px 10px", borderBottom: "1px solid #e2e8f0", color: "#0f172a", fontSize: 12.5, fontWeight: 800, textAlign: "center", whiteSpace: "nowrap" }}>
                  {formatMoney(row.revenue)}
                </td>
              </tr>
            ))}
            <tr>
              {["Tổng cộng", "", totals.opening, totals.entered, totals.exited, totals.closing, formatMoney(totals.revenue)].map((value, index) => (
                <td key={`total-${index}`} style={{ padding: "11px 10px", borderTop: "1px solid #cbd5e1", background: "#f8fafc", color: index === 6 ? "#1d4ed8" : "#172033", fontSize: 12.5, fontWeight: 800, textAlign: "center", whiteSpace: "nowrap" }}>
                  {value}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default GeneralStats;
