import React, { useMemo, useState } from "react";
import { FiBell } from "react-icons/fi";
import { formatDateTime, formatMoney } from "../utils";

const NotificationBell = ({
  devices = [],
  operations = {},
  feedbacks = [],
  buttonLabel = "Thông báo",
  buttonStyle,
}) => {
  const [open, setOpen] = useState(false);

  const notifications = useMemo(() => {
    const offlineDevices = devices
      .filter((device) => device.status !== "online")
      .slice(0, 3)
      .map((device) => ({
        id: `device-${device._id}`,
        title: `Thiết bị ${device.name} đang ${device.status}`,
        meta: device.locationLabel || device.parkingId?.name || "Chưa rõ vị trí",
      }));

    const overdue = Number(operations.overdueSessions || 0)
      ? [{
          id: "overdue-sessions",
          title: `${operations.overdueSessions} xe đang quá giờ`,
          meta: "Cần kiểm tra thu phí/phí phạt",
        }]
      : [];

    const payments = (operations.recentPayments || []).slice(0, 2).map((payment) => ({
      id: `payment-${payment._id}`,
      title: `Thanh toán ${formatMoney(payment.amount)}`,
      meta: formatDateTime(payment.createdAt),
    }));

    const support = feedbacks.slice(0, 2).map((feedback) => ({
      id: `feedback-${feedback._id}`,
      title: feedback.subject || "Phản hồi mới",
      meta: feedback.name || feedback.userId?.name || "Khách hàng",
    }));

    return [...overdue, ...offlineDevices, ...payments, ...support];
  }, [devices, feedbacks, operations]);

  return (
    <div style={{ position: "relative" }}>
      <button
        type="button"
        style={
          buttonStyle || {
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-sm)",
            background: "var(--color-primary-light)",
            color: "var(--color-primary)",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            minHeight: 36,
            padding: "7px 10px",
            fontSize: 13,
            fontWeight: 800,
          }
        }
        onClick={() => setOpen((value) => !value)}
      >
        <FiBell />
        <span>{buttonLabel}</span>
        {notifications.length > 0 && (
          <span
            style={{
              position: "absolute",
              top: -6,
              right: -5,
              minWidth: 18,
              height: 18,
              padding: "0 5px",
              borderRadius: 999,
              background: "var(--color-danger)",
              color: "var(--color-surface)",
              fontSize: 11,
              lineHeight: "18px",
            }}
          >
            {notifications.length}
          </span>
        )}
      </button>
      {open && (
        <div style={{ position: "absolute", top: 44, right: 0, zIndex: 20, width: 340, border: "1px solid #d7dee8", borderRadius: 6, background: "#ffffff", boxShadow: "0 24px 70px rgba(15, 23, 42, 0.22)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderBottom: "1px solid #d7dee8" }}>
            <strong>Thông báo</strong>
            <small style={{ color: "#64748b" }}>{notifications.length} mục cần xem</small>
          </div>
          <div style={{ display: "grid", maxHeight: 340, overflow: "auto" }}>
            {notifications.map((item) => (
              <article key={item.id} style={{ display: "grid", gap: 4, padding: "12px 14px", borderBottom: "1px solid #eef2f6" }}>
                <strong>{item.title}</strong>
                <small style={{ color: "#64748b" }}>{item.meta}</small>
              </article>
            ))}

          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
