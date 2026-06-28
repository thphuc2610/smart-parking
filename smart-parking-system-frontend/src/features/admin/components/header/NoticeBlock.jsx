import React from "react";

const NoticeBlock = ({ isError, noticeText }) => (
  <div
    style={{
      display: "grid",
      gridTemplateRows: "auto 1fr",
      gap: 6,
      minHeight: "var(--staff-header-block-min-height)",
      padding: "var(--staff-header-padding-y) var(--staff-header-padding-x)",
      borderRight: "1px solid var(--color-border)",
      background: "var(--color-surface-muted)",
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
      Thông báo
    </span>
    <div
      style={{
        display: "grid",
        alignItems: "center",
        minHeight: "clamp(42px, 4vw, 52px)",
        padding: "8px 10px",
        border: `1px solid ${
          isError ? "var(--color-danger-border)" : "var(--color-border)"
        }`,
        borderRadius: "var(--radius-sm)",
        background: isError
          ? "var(--color-danger-soft)"
          : "var(--color-primary-light)",
        color: isError ? "var(--color-danger-text)" : "var(--color-primary)",
        fontSize: "clamp(13px, 1.1vw, 15px)",
        fontWeight: 700,
        lineHeight: 1.2,
        overflowWrap: "anywhere",
      }}
    >
      {noticeText}
    </div>
  </div>
);

export default NoticeBlock;
