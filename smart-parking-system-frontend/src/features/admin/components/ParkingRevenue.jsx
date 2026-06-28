import React, { useMemo } from "react";
import { formatMoney } from "../utils";

const groupRows = [
  { key: "fourWheeler", label: "Ô tô" },
  { key: "twoWheeler", label: "Xe máy" },
  { key: "heavyVehicle", label: "Nhà thầu / xe lớn" },
  { key: "bicycle", label: "Xe đạp" },
];

const ParkingRevenue = ({ monthlyVehicles, visitorVehicles }) => {
  const todayLabel = new Date().toLocaleDateString("vi-VN");

  const rows = useMemo(() => {
    const visitorRows = groupRows.map((row) => {
      const sessions = visitorVehicles.filter((session) => session.vehicleType === row.key);
      return {
        id: `visitor-${row.key}`,
        vehicle: row.label,
        group: "Vé lượt",
        opening: sessions.length,
        entered: sessions.filter((session) => session.status !== "cancelled").length,
        exited: sessions.filter((session) => session.status === "completed").length,
        inside: sessions.filter((session) => session.status !== "completed").length,
        revenue: sessions.reduce((sum, session) => sum + Number(session.totalAmount || 0) + Number(session.fineAmount || 0), 0),
      };
    });

    const monthlyRows = groupRows.map((row) => {
      const cards = monthlyVehicles.filter((card) => card.vehicleId?.vehicleType === row.key);
      return {
        id: `monthly-${row.key}`,
        vehicle: row.label,
        group: "Vé tháng",
        opening: cards.length,
        entered: cards.filter((card) => !card.returnedAt).length,
        exited: cards.filter((card) => card.returnedAt).length,
        inside: cards.filter((card) => !card.returnedAt).length,
        revenue: cards.reduce((sum, card) => sum + Number(card.depositAmount || 0), 0),
      };
    });

    return [...visitorRows, ...monthlyRows];
  }, [monthlyVehicles, visitorVehicles]);

  const sumByGroup = (group) =>
    rows
      .filter((row) => row.group === group)
      .reduce(
        (total, row) => ({
          opening: total.opening + row.opening,
          entered: total.entered + row.entered,
          exited: total.exited + row.exited,
          inside: total.inside + row.inside,
          revenue: total.revenue + row.revenue,
        }),
        { opening: 0, entered: 0, exited: 0, inside: 0, revenue: 0 }
      );

  const visitorTotal = sumByGroup("Vé lượt");
  const monthlyTotal = sumByGroup("Vé tháng");
  const grandTotal = {
    opening: visitorTotal.opening + monthlyTotal.opening,
    entered: visitorTotal.entered + monthlyTotal.entered,
    exited: visitorTotal.exited + monthlyTotal.exited,
    inside: visitorTotal.inside + monthlyTotal.inside,
    revenue: visitorTotal.revenue + monthlyTotal.revenue,
  };

  const renderTotal = (label, total) => (
    <tr>
      {[label, "", total.opening, total.entered, total.exited, total.inside, formatMoney(total.revenue)].map((value, index) => (
        <td key={`${label}-${index}`} style={{ padding: "10px 8px", borderTop: "1px solid #cbd5e1", background: "#f8fafc", color: index === 6 ? "#e5484d" : "#0f172a", fontSize: 12.5, fontWeight: 800, textAlign: "center", whiteSpace: "nowrap" }}>
          {value}
        </td>
      ))}
    </tr>
  );

  return (
    <section style={{ display: "grid", gap: 14, padding: 14, border: "1px solid #d7dee8", borderRadius: 12, background: "linear-gradient(180deg, #ffffff, #f8fafc)", boxShadow: "0 14px 30px rgba(15, 23, 42, 0.06)" }}>
      <div style={{ display: "grid", gap: 4 }}>
        <p style={{ margin: 0, color: "#2563eb", fontSize: 10.5, fontWeight: 800, textTransform: "uppercase" }}>Doanh thu</p>
        <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Báo cáo doanh thu bãi xe ngày {todayLabel}</h2>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
        {[
          ["Vé lượt", formatMoney(visitorTotal.revenue)],
          ["Vé tháng", formatMoney(monthlyTotal.revenue)],
          ["Tổng cộng", formatMoney(grandTotal.revenue)],
        ].map(([label, value]) => (
          <div key={label} style={{ display: "grid", gap: 4, padding: 12, border: "1px solid #d7dee8", borderRadius: 10, background: "#ffffff" }}>
            <span style={{ color: "#64748b", fontSize: 10.5, fontWeight: 800, textTransform: "uppercase" }}>{label}</span>
            <strong style={{ color: "#0f172a", fontSize: 18, fontWeight: 950 }}>{value}</strong>
          </div>
        ))}
      </div>

      <div style={{ overflow: "auto", border: "1px solid #d7dee8", borderRadius: 10, background: "#ffffff" }}>
        <table style={{ width: "100%", minWidth: 760, borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Loại xe", "Nhóm", "Tồn đầu kỳ", "Vào", "Ra", "Tồn cuối kỳ", "Doanh thu"].map((label) => (
                <th key={label} style={{ padding: "10px 8px", borderBottom: "1px solid #cbd5e1", background: "#f4f8ff", color: "#64748b", fontSize: 11.5, fontWeight: 800, textAlign: "center", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {[row.vehicle, row.group, row.opening, row.entered, row.exited, row.inside].map((value, index) => (
                  <td key={`${row.id}-${index}`} style={{ padding: "10px 8px", borderBottom: "1px solid #d7dee8", color: "#0f172a", fontSize: 12.5, fontWeight: 800, textAlign: "center" }}>
                    {value}
                  </td>
                ))}
                <td style={{ padding: "10px 8px", borderBottom: "1px solid #d7dee8", color: "#e5484d", fontSize: 12.5, fontWeight: 800, textAlign: "center", whiteSpace: "nowrap" }}>
                  {formatMoney(row.revenue)}
                </td>
              </tr>
            ))}
            {renderTotal("Tổng vé tháng", monthlyTotal)}
            {renderTotal("Tổng vé lượt", visitorTotal)}
            {renderTotal("Tổng cộng", grandTotal)}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ParkingRevenue;
