import React from "react";
import { formatMoney } from "../../../../shared/utils";
import DashboardStat from "../DashboardStat";
import BrandBlock from "./BrandBlock";
import NoticeBlock from "./NoticeBlock";
import RevenueCard from "./RevenueCard";

const Header = ({ dashboardStats, message }) => {
  const insideCapacity = 5000;
  const insideCapacityByType = {
    twoWheeler: 3500,
    fourWheeler: 1000,
    bicycle: 500
  };
  const insideLabel = `${dashboardStats.inside.total}/${insideCapacity}`;
  const isError = message?.type === "error";
  const noticeText = message?.text || "";

  return (
    <header
      style={{
        display: "grid",
        gridTemplateColumns:
          "minmax(240px, 1.15fr) minmax(240px, 1.15fr) repeat(4, minmax(180px, 1fr))",
        gridAutoRows: "minmax(96px, auto)",
        alignItems: "stretch",
        borderBottom: "4px solid var(--color-primary)",
        background: "var(--color-surface)",
        boxShadow: "var(--shadow-panel)",
      }}
    >
      <BrandBlock />
      <NoticeBlock isError={isError} noticeText={noticeText} />
      <div style={{ borderRight: "1px solid var(--color-border)" }}>
        <DashboardStat title="Xe vào" stats={dashboardStats.entry} />
      </div>
      <div style={{ borderRight: "1px solid var(--color-border)" }}>
        <DashboardStat title="Xe ra" stats={dashboardStats.exit} />
      </div>
      <div style={{ borderRight: "1px solid var(--color-border)" }}>
        <DashboardStat
          title="Trong bãi"
          stats={dashboardStats.inside}
          totalLabel={insideLabel}
          capacityByType={insideCapacityByType}
        />
      </div>
      <RevenueCard value={formatMoney(dashboardStats.revenue)} />
    </header>
  );
};

export default Header;
