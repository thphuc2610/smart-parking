import React from "react";
import { formatClock, formatDateOnly } from "../../../../shared/utils";
import FooterActionButton from "./FooterActionButton";

const Footer = ({
  clock,
  loading,
  onCloseApp,
  onHandoverShift,
  onLookup,
  onRestart,
  onShowLatestVehicle,
  onShowStats,
}) => (
  <footer
    style={{
      zIndex: 20,
      display: "flex",
      flexWrap: "nowrap",
      alignItems: "stretch",
      gap: 10,
      width: "100%",
      boxSizing: "border-box",
      minHeight: 52,
      padding: "7px 10px",
      borderTop: `2px solid var(--color-primary)`,
      background: "var(--color-surface)",
      boxShadow: "0 -2px 12px rgba(15, 23, 42, 0.12)",
      overflowX: "auto",
    }}
  >
    <div
      style={{
        display: "flex",
        flexWrap: "nowrap",
        alignItems: "center",
        gap: 7,
        minWidth: 0,
        flex: "1 0 auto",
      }}
    >
      <FooterActionButton danger onClick={onCloseApp}>
        F1 Đóng phần mềm
      </FooterActionButton>
      <FooterActionButton onClick={onShowStats}>
        F2 Thống kê
      </FooterActionButton>
      <FooterActionButton disabled={loading} onClick={onLookup}>
        F3 Tra cứu lượt xe
      </FooterActionButton>
      <FooterActionButton onClick={onRestart}>
        F5 Khởi động lại
      </FooterActionButton>
      <FooterActionButton onClick={onHandoverShift}>
        F6 Giao ca
      </FooterActionButton>
    </div>
    <div
      style={{
        display: "grid",
        alignContent: "center",
        gap: 2,
        flex: "0 0 180px",
        width: 180,
        minWidth: 180,
        padding: "4px 12px",
        borderLeft: `1px solid var(--color-border)`,
        textAlign: "right",
        boxSizing: "border-box",
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{ color: "var(--color-text-muted)", fontSize: 12, fontWeight: 800 }}
      >
        {formatDateOnly(clock)}
      </span>
      <strong style={{ color: "var(--color-text)", fontSize: 20, fontWeight: 800 }}>
        {formatClock(clock)}
      </strong>
    </div>
  </footer>
);

export default Footer;
