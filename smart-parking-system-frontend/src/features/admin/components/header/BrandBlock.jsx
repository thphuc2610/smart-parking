import React from "react";

const BrandBlock = () => (
  <div
    style={{
      display: "grid",
      alignContent: "center",
      gap: 4,
      minHeight: "var(--staff-header-block-min-height)",
      padding: "var(--staff-header-padding-y) var(--staff-header-padding-x)",
      borderRight: "1px solid var(--color-border)",
    }}
  >
    <strong
      style={{
        color: "var(--color-primary)",
        fontSize: "var(--staff-header-brand-font)",
        fontWeight: 800,
        overflowWrap: "anywhere",
      }}
    >
      SMART PARKING
    </strong>
    <span
      style={{
        color: "var(--color-text-muted)",
        fontSize: "var(--staff-header-subtitle-font)",
        fontWeight: 800,
      }}
    >
      Máy quản lý bãi giữ xe thông minh
    </span>
  </div>
);

export default BrandBlock;
