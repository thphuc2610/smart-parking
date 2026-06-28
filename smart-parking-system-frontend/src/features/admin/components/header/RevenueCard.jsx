import React from "react";

const RevenueCard = ({ value }) => (
  <div
    style={{
      display: "grid",
      gridTemplateRows: "auto 1fr",
      gap: 6,
      minHeight: "var(--staff-header-block-min-height)",
      padding: "var(--staff-header-padding-y) var(--staff-header-padding-x)",
      background: "var(--color-surface)",
    }}
  >
    <span
      style={{
        color: "var(--color-text-muted)",
        fontSize: "var(--staff-header-title-font)",
        fontWeight: 800,
        textTransform: "uppercase",
        lineHeight: 1.2,
        whiteSpace: "nowrap",
      }}
    >
      Tổng tiền
    </span>
    <div
      style={{
        display: "grid",
        alignItems: "center",
        minHeight: "clamp(42px, 4vw, 52px)",
        padding: "8px 10px",
        border: `1px solid var(--color-border)`,
        borderRadius: "var(--radius-sm)",
        background: "var(--color-primary-light)",
        color: "var(--color-danger)",
        fontSize: "var(--staff-header-value-font)",
        fontWeight: 800,
        lineHeight: 1.1,
        overflowWrap: "anywhere",
        textAlign: "right",
      }}
    >
      {value}
    </div>
  </div>
);

export default RevenueCard;
