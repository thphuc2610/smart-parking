import React from "react";

const vehicleLabels = [
  ["Ô tô", "fourWheeler"],
  ["Xe máy", "twoWheeler"],
  ["Hỗn hợp", "bicycle"],
];

const DashboardStatBlock = ({ title, total, totalLabel, items = {}, capacityByType }) => (
  <div
    style={{
      display: "grid",
      gridTemplateRows: "auto 1fr",
      gap: 6,
      minHeight: "var(--staff-header-block-min-height)",
      padding: "var(--staff-header-padding-y) var(--staff-header-padding-x)",
      borderRight: "1px solid var(--color-border)",
      background: "var(--color-surface)",
    }}
  >
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        gap: 8,
        alignItems: "start",
        minHeight: 20,
      }}
    >
      <span
        style={{
          color: "var(--color-text-muted)",
          fontSize: "var(--staff-header-title-font)",
          fontWeight: 800,
          lineHeight: 1.2,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </span>
      <strong
        style={{
          color: "var(--color-primary)",
          fontSize: "var(--staff-header-number-font)",
          fontWeight: 800,
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        {totalLabel || total}
      </strong>
    </div>
    <dl
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        gap: 6,
        margin: 0,
        minHeight: 48,
      }}
    >
      {vehicleLabels.map(([label, key]) => (
        (() => {
          const value = Number(items[key] || 0);
          const capacity = Number(capacityByType?.[key] || 0);

          return (
          <div
            key={key}
            style={{
            display: "grid",
            gridTemplateRows: "auto 1fr",
            gap: 4,
            minHeight: 52,
            padding: 8,
            borderRadius: "var(--radius-sm)",
            background: "var(--color-primary-light)",
          }}
        >
          <dt
            style={{
              color: "var(--color-text-muted)",
              fontSize: "var(--staff-header-chip-font)",
              fontWeight: 800,
              lineHeight: 1.15,
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </dt>
          <dd
            style={{
              margin: 0,
              color: "var(--color-text)",
              fontSize: "clamp(12px, 1vw, 14px)",
              fontWeight: 600,
              lineHeight: 1.05,
              textAlign: "right",
              whiteSpace: "nowrap",
              alignSelf: "end",
            }}
          >
            {capacity > 0 ? `${value} / ${capacity}` : value}
          </dd>
        </div>
          );
        })()
      ))}
    </dl>
  </div>
);

export default DashboardStatBlock;
