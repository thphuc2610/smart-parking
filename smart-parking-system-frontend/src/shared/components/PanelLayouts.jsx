const PanelSectionLayout = ({ children }) => (
  <div
    style={{
      display: "grid",
      gridTemplateRows: "auto minmax(0, 1fr)",
      gap: 12,
      minHeight: 0,
      height: "100%",
    }}
  >
    {children}
  </div>
);

const PanelFilterGrid = ({ children, minColWidth = 180 }) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: `repeat(auto-fit, minmax(${minColWidth}px, 1fr))`,
      gap: 8,
      padding: 10,
      border: "1px solid var(--color-border-strong)",
      borderRadius: "var(--radius-md)",
      background: "var(--color-surface-muted)",
    }}
  >
    {children}
  </div>
);

export { PanelFilterGrid, PanelSectionLayout };
