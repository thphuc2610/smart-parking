import React from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "../utils";
import { StatusBadge } from "./tongQuanShared";

const colors = ["#2563eb", "#0f766e", "#d97706", "#dc2626", "#7c3aed"];

const TongQuanInsights = ({ vehicleStats, revenueStats, revenueTotal, vehicleTotal, occupancy, vehiclesParkedToday }) => (
  <section
    style={{
      display: "grid",
      gridTemplateColumns: "minmax(0, 1.2fr) minmax(320px, 0.8fr)",
      gap: 16,
      alignItems: "stretch",
    }}
  >
    <article
      style={{
        display: "grid",
        gap: 12,
        padding: 18,
        borderRadius: 22,
        border: "1px solid #dbe3ef",
        background: "linear-gradient(180deg, #ffffff, #f8fbff)",
        boxShadow: "0 16px 40px rgba(15, 23, 42, 0.08)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <StatusBadge tone="info">Bieu do</StatusBadge>
        <span style={{ color: "#64748b", fontSize: 12, fontWeight: 800 }}>Tong nhom: {vehicleTotal}</span>
      </div>
      <h3 style={{ margin: 0, color: "#0f172a", fontSize: 18, fontWeight: 950 }}>Xe va doanh thu</h3>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 220px", gap: 14, alignItems: "center" }}>
        <ResponsiveContainer width="100%" height={230}>
          <LineChart data={revenueStats}>
            <XAxis dataKey="_id" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
            <YAxis tick={{ fill: "#64748b", fontSize: 12 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
            <Tooltip
              formatter={(value) => formatMoney(value)}
              contentStyle={{ border: "1px solid #d7dee8", borderRadius: 12, boxShadow: "0 14px 32px rgba(15, 23, 42, 0.14)" }}
              itemStyle={{ fontSize: 12 }}
            />
            <Line type="monotone" dataKey="bookingRevenue" stroke="#2563eb" strokeWidth={3} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="fineRevenue" stroke="#dc2626" strokeWidth={3} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>

        <div style={{ display: "grid", gap: 8 }}>
          {(vehicleStats || []).slice(0, 5).map((entry, index) => {
            const count = Number(entry.count) || 0;
            const percent = vehicleTotal > 0 ? Math.round((count / vehicleTotal) * 100) : 0;
            const color = colors[index % colors.length];

            return (
              <div key={entry.vehicleType || `${entry.name}-${index}`} style={{ display: "grid", gap: 5, padding: 10, borderRadius: 14, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ color: "#0f172a", fontSize: 13, fontWeight: 800 }}>{entry.name}</span>
                  <strong style={{ color: color, fontSize: 13, fontWeight: 800 }}>{percent}%</strong>
                </div>
                <div style={{ height: 7, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }}>
                  <div style={{ width: `${percent}%`, height: "100%", borderRadius: 999, background: color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>

    <article
      style={{
        display: "grid",
        gap: 12,
        padding: 18,
        borderRadius: 22,
        border: "1px solid #dbe3ef",
        background: "linear-gradient(180deg, #ffffff, #f8fbff)",
        boxShadow: "0 16px 40px rgba(15, 23, 42, 0.08)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <StatusBadge tone="info">Tai chinh</StatusBadge>
        <span style={{ color: "#64748b", fontSize: 12, fontWeight: 800 }}>{formatMoney(revenueTotal)}</span>
      </div>
      <h3 style={{ margin: 0, color: "#0f172a", fontSize: 18, fontWeight: 950 }}>Doanh thu 7 ngay</h3>

      <div style={{ display: "grid", gap: 10, padding: 12, borderRadius: 16, background: "#eff6ff", border: "1px solid #dbeafe" }}>
        <span style={{ color: "#1d4ed8", fontSize: 11, fontWeight: 800, textTransform: "uppercase" }}>Tong thu</span>
        <strong style={{ color: "#0f172a", fontSize: 28, fontWeight: 950 }}>{formatMoney(revenueTotal)}</strong>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
        <div style={{ display: "grid", gap: 4, padding: 12, borderRadius: 14, background: "#f0fdf4", border: "1px solid #dcfce7" }}>
          <span style={{ color: "#166534", fontSize: 11, fontWeight: 800, textTransform: "uppercase" }}>Ve / dat cho</span>
          <strong style={{ color: "#0f172a", fontSize: 18, fontWeight: 800 }}>
            {formatMoney((revenueStats || []).reduce((total, item) => total + Number(item.bookingRevenue || 0), 0))}
          </strong>
        </div>
        <div style={{ display: "grid", gap: 4, padding: 12, borderRadius: 14, background: "#fff7ed", border: "1px solid #fed7aa" }}>
          <span style={{ color: "#9a3412", fontSize: 11, fontWeight: 800, textTransform: "uppercase" }}>Phi phat</span>
          <strong style={{ color: "#0f172a", fontSize: 18, fontWeight: 800 }}>
            {formatMoney((revenueStats || []).reduce((total, item) => total + Number(item.fineRevenue || 0), 0))}
          </strong>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
        <div style={{ display: "grid", gap: 4, padding: 12, borderRadius: 14, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
          <span style={{ color: "#64748b", fontSize: 11, fontWeight: 800, textTransform: "uppercase" }}>Xe hom nay</span>
          <strong style={{ color: "#0f172a", fontSize: 18, fontWeight: 800 }}>{vehiclesParkedToday}</strong>
        </div>
        <div style={{ display: "grid", gap: 4, padding: 12, borderRadius: 14, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
          <span style={{ color: "#64748b", fontSize: 11, fontWeight: 800, textTransform: "uppercase" }}>Cong suat</span>
          <strong style={{ color: "#0f172a", fontSize: 18, fontWeight: 800 }}>{occupancy}%</strong>
        </div>
      </div>
    </article>
  </section>
);

export default TongQuanInsights;
