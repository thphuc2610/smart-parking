const valueStyle = (tone) => ({
  display: "flex",
  alignItems: "center",
  minHeight: 26,
  minWidth: 0,
  padding: "4px 8px",
  borderBottom: `1px solid var(--color-border-strong)`,
  color: tone === "danger" ? "var(--color-danger)" : "var(--color-text)",
  fontSize: "clamp(13px, 0.84vw, 14px)",
  fontWeight: 800,
  overflowWrap: "anywhere",
});

const labelStyle = {
  color: "var(--color-text-muted)",
  fontSize: "clamp(12px, 0.76vw, 13px)",
  fontWeight: 800,
  whiteSpace: "nowrap",
};

const VehicleInfoRow = ({
  leftLabel,
  leftValue,
  rightLabel,
  rightTone,
  rightValue,
}) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns:
        "clamp(78px, 7.2vw, 96px) minmax(120px, 1fr) clamp(88px, 8vw, 110px) minmax(132px, 1.18fr)",
      gap: "clamp(4px, 0.55vw, 8px)",
      alignItems: "center",
      minHeight: 30,
      minWidth: 0,
    }}
  >
    <span style={labelStyle}>{leftLabel}</span>
    <strong style={valueStyle()}>{leftValue}</strong>
    <span style={labelStyle}>{rightLabel}</span>
    <strong style={valueStyle(rightTone)}>{rightValue}</strong>
  </div>
);

export default VehicleInfoRow;
