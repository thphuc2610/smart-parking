import React from "react";
import { MetricCard, StatusBadge } from "./tongQuanShared";

const TongQuanHero = ({
  occupancy,
  vehiclesParkedToday,
  activeSessions,
  overdueSessions,
  deviceRate,
  occupancyStatus,
  productivityStatus,
  qualityStatus,
  healthNarrative,
}) => {
  const serviceRate = Math.max(0, 100 - Math.round((overdueSessions / Math.max(activeSessions, 1)) * 100));
  const leadTone = occupancy < 60 ? "success" : occupancy < 85 ? "warning" : "danger";

  return (
    <section
      style={{
        display: "grid",
        gap: 12,
        padding: 18,
        borderRadius: 22,
        border: "1px solid rgba(148, 163, 184, 0.2)",
        background:
          "radial-gradient(circle at top left, rgba(59, 130, 246, 0.16), transparent 26%), linear-gradient(135deg, #ffffff 0%, #f7fbff 45%, #eef4ff 100%)",
        boxShadow: "0 18px 42px rgba(15, 23, 42, 0.08)",
      }}
    >
      <div style={{ display: "grid", gap: 8 }}>
        <StatusBadge tone={leadTone}>Tong quan</StatusBadge>
        <h2 style={{ margin: 0, color: "#0f172a", fontSize: 26, fontWeight: 950, lineHeight: 1.1 }}>
          So lieu chinh
        </h2>
        <p style={{ margin: 0, color: "#475569", fontSize: 13.2, lineHeight: 1.5 }}>{healthNarrative}</p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 12,
        }}
      >
        <MetricCard title="Cong suat" value={`${occupancy}%`} caption="Bai" hint={occupancyStatus.hint} tone={occupancyStatus.tone} />
        <MetricCard title="Xe hom nay" value={vehiclesParkedToday} caption="Luot" hint={`Trong bai: ${activeSessions} xe`} tone="success" />
        <MetricCard title="Thiet bi" value={`${deviceRate}%`} caption="Online" hint={qualityStatus.hint} tone={qualityStatus.tone} />
      </div>
    </section>
  );
};

export default TongQuanHero;
