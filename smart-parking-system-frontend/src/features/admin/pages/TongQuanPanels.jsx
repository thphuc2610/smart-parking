import React from "react";
import { formatDateTime, formatMoney } from "../utils";
import { ProgressRow, StatusBadge } from "./tongQuanShared";

const themeMap = {
  danger: { border: "#fecaca", background: "#fff1f2" },
  warning: { border: "#fde68a", background: "#fffbeb" },
  info: { border: "#bfdbfe", background: "#eff6ff" },
};

const TongQuanPanels = ({
  occupancy,
  occupancyStatus,
  onlineDevices,
  totalDevices,
  qualityStatus,
  overdueSessions,
  activeSessions,
  productivityStatus,
  operations,
  parkingLots,
  alerts,
  reportHighlights,
  bookingCount,
  paymentCount,
}) => {
  const recentBookings = (operations?.recentBookings || []).slice(0, 3);
  const recentPayments = (operations?.recentPayments || []).slice(0, 3);
  const featuredParkingLots = (parkingLots || []).slice(0, 3);

  return (
    <section style={{ display: "grid", gap: 16 }}>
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
          <StatusBadge tone="info">Alert</StatusBadge>
          <span style={{ color: "#64748b", fontSize: 12, fontWeight: 800 }}>{alerts.length} muc</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
          {alerts.length > 0 ? (
            alerts.map((alert, index) => {
              const theme = themeMap[alert.tone] || themeMap.info;
              return (
                <article
                  key={`${alert.title}-${index}`}
                  style={{
                    display: "grid",
                    gap: 6,
                    padding: 12,
                    borderRadius: 16,
                    border: `1px solid ${theme.border}`,
                    background: theme.background,
                  }}
                >
                  <strong style={{ color: "#0f172a", fontSize: 14, fontWeight: 800 }}>{alert.title}</strong>
                  <p style={{ margin: 0, color: "#475569", fontSize: 12.5, lineHeight: 1.5 }}>{alert.detail}</p>
                </article>
              );
            })
          ) : (
            <div style={{ padding: 12, borderRadius: 16, border: "1px dashed #cbd5e1", color: "#64748b" }}>
              Khong co canh bao
            </div>
          )}
        </div>
      </article>

      <section style={{ display: "grid", gridTemplateColumns: "minmax(0, 0.95fr) minmax(0, 1.05fr)", gap: 16 }}>
        <article
          style={{
            display: "grid",
            gap: 10,
            padding: 18,
            borderRadius: 22,
            border: "1px solid #dbe3ef",
            background: "linear-gradient(180deg, #ffffff, #f8fbff)",
            boxShadow: "0 16px 40px rgba(15, 23, 42, 0.08)",
          }}
        >
          <StatusBadge tone="info">System status</StatusBadge>
          <ProgressRow label="Cong suat" value={occupancy} tone={occupancyStatus.tone} hint={occupancyStatus.hint} />
          <ProgressRow
            label="Thiet bi"
            value={onlineDevices}
            max={totalDevices || 1}
            tone={qualityStatus.tone}
            hint={`${onlineDevices}/${totalDevices} online`}
          />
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
          <StatusBadge tone="info">Bao cao</StatusBadge>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
            {reportHighlights.map((item) => (
              <article key={item.label} style={{ display: "grid", gap: 4, padding: 12, borderRadius: 16, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                <span style={{ color: "#64748b", fontSize: 11, fontWeight: 800, textTransform: "uppercase" }}>{item.label}</span>
                <strong style={{ color: "#0f172a", fontSize: 20, fontWeight: 950 }}>{item.value}</strong>
              </article>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
            <div style={{ display: "grid", gap: 8 }}>
              <strong style={{ color: "#0f172a", fontSize: 14, fontWeight: 800 }}>Booking</strong>
              {recentBookings.length > 0 ? (
                recentBookings.map((booking) => (
                  <article key={booking._id} style={{ display: "grid", gap: 3, padding: 10, borderRadius: 14, border: "1px solid #e2e8f0", background: "#ffffff" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <strong style={{ color: "#0f172a", fontSize: 13, fontWeight: 800 }}>{booking.vehicleNumber}</strong>
                      <span style={{ color: "#2563eb", fontSize: 12, fontWeight: 800 }}>{booking.bookingStatus}</span>
                    </div>
                    <small style={{ color: "#64748b", fontSize: 12 }}>{formatDateTime(booking.createdAt)}</small>
                  </article>
                ))
              ) : (
                <div style={{ color: "#64748b", fontSize: 13 }}>Khong co booking</div>
              )}
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              <strong style={{ color: "#0f172a", fontSize: 14, fontWeight: 800 }}>Thanh toan</strong>
              {recentPayments.length > 0 ? (
                recentPayments.map((payment) => (
                  <article key={payment._id} style={{ display: "grid", gap: 3, padding: 10, borderRadius: 14, border: "1px solid #e2e8f0", background: "#ffffff" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <strong style={{ color: "#0f172a", fontSize: 13, fontWeight: 800 }}>{formatMoney(payment.amount)}</strong>
                      <span style={{ color: "#0f766e", fontSize: 12, fontWeight: 800 }}>{payment.status}</span>
                    </div>
                    <small style={{ color: "#64748b", fontSize: 12 }}>{formatDateTime(payment.createdAt)}</small>
                  </article>
                ))
              ) : (
                <div style={{ color: "#64748b", fontSize: 13 }}>Khong co giao dich</div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <StatusBadge tone="info">{bookingCount} booking</StatusBadge>
            <StatusBadge tone="info">{paymentCount} payment</StatusBadge>
          </div>

          <div style={{ display: "grid", gap: 8, padding: 12, borderRadius: 16, background: "#eff6ff", border: "1px solid #dbeafe" }}>
            <StatusBadge tone="info">Bai xe</StatusBadge>
            <div style={{ display: "grid", gap: 8 }}>
              {featuredParkingLots.length > 0 ? (
                featuredParkingLots.map((parking) => (
                  <article key={parking._id} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: 10, borderRadius: 14, background: "#ffffff", border: "1px solid #dbeafe" }}>
                    <strong style={{ color: "#0f172a", fontSize: 13.5, fontWeight: 800 }}>{parking.name}</strong>
                    <StatusBadge tone="info">{parking.totalSlots || 0}</StatusBadge>
                  </article>
                ))
              ) : (
                <div style={{ color: "#64748b", fontSize: 13 }}>Chua co bai</div>
              )}
            </div>
          </div>
        </article>
      </section>
    </section>
  );
};

export default TongQuanPanels;
