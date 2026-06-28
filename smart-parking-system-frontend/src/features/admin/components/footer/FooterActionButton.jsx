import React from "react";

const FooterActionButton = ({
  children,
  danger = false,
  disabled = false,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flex: "0 0 156px",
      width: 156,
      minWidth: 156,
      maxWidth: 156,
      height: 38,
      boxSizing: "border-box",
      padding: "6px 10px",
      border: `1px solid var(--color-border)`,
      borderRadius: "var(--radius-sm)",
      background: danger ? "var(--color-danger-soft)" : "var(--color-primary-light)",
      color: danger ? "var(--color-danger)" : "var(--color-primary)",
      cursor: disabled ? "not-allowed" : "pointer",
      fontSize: 14,
      fontWeight: 800,
      lineHeight: 1.15,
      textAlign: "center",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
      opacity: disabled ? 0.55 : 1,
    }}
  >
    {children}
  </button>
);

export default FooterActionButton;
