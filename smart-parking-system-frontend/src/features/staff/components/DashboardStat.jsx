const vehicleStatItems = [
  ["Ô tô", "fourWheeler"],
  ["Xe máy", "twoWheeler"],
  ["Hỗn hợp", "bicycle"],
];

const DashboardStat = ({ title, stats, totalLabel, capacityByType }) => (
  <div
    style={{
      display: "grid",
      gridTemplateRows: "auto 1fr",
      gap: 6,
      minHeight: "var(--staff-header-block-min-height)",
      padding:
        "var(--staff-header-padding-y) var(--staff-header-padding-x)",
      borderRight: `1px solid var(--color-border)`,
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
        {totalLabel || stats.total}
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
      {vehicleStatItems.map(([label, key]) => {
        const capacity = Number(capacityByType?.[key] || 0);
        const value = capacity ? `${stats[key]} / ${capacity}` : stats[key];

        return (
          <div
            key={key}
            style={{
              display: "grid",
              gridTemplateRows: "auto 1fr",
              gap: 4,
              minHeight: 52,
              padding: "8px",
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
                fontSize: capacity
                  ? "clamp(12px, 1vw, 14px)"
                  : "clamp(13px, 1.15vw, 16px)",
                fontWeight: 800,
                lineHeight: 1.05,
                textAlign: "right",
                whiteSpace: "nowrap",
                alignSelf: "end",
              }}
            >
              {value}
            </dd>
          </div>
        );
      })}
    </dl>
  </div>
);

export default DashboardStat;
