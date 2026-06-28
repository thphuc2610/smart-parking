import React from "react";
import BrandBlock from "./BrandBlock";
import DashboardStatBlock from "./DashboardStatBlock";
import NoticeBlock from "./NoticeBlock";
import RevenueCard from "./RevenueCard";
import SearchBlock from "./SearchBlock";
import { useAdminHeader } from "../../hooks/useAdminHeader";
import { formatMoney } from "../../utils";

const Header = ({
  message,
  modules,
  onChangeModule,
  searchRequestKey,
  headerStats,
}) => {
  const { notice, search, stats } = useAdminHeader({
    message,
    modules,
    onChangeModule,
    searchRequestKey,
    headerStats,
  });

  return (
    <header
      style={{
        display: "grid",
        gridTemplateColumns:
          "minmax(220px, 1.15fr) minmax(240px, 1.35fr) minmax(240px, 1.15fr) repeat(4, minmax(180px, 1fr))",
        alignItems: "stretch",
        borderBottom: "4px solid var(--color-primary)",
        background: "var(--color-surface)",
        boxShadow: "var(--shadow-panel)",
      }}
    >
      <BrandBlock />
      <NoticeBlock isError={notice.isError} noticeText={notice.text} />
      <div>
        <SearchBlock
          displayedModules={search.displayedModules}
          handleSubmit={search.handleSubmit}
          inputRef={search.inputRef}
          isSearchOpen={search.isSearchOpen}
          keyword={search.keyword}
          openModule={search.openModule}
          searchRef={search.searchRef}
          setIsSearchOpen={search.setIsSearchOpen}
          setKeyword={search.setKeyword}
        />
      </div>
      <DashboardStatBlock title="Xe vào" total={stats.entryTotal} items={stats.entryCounts} />
      <DashboardStatBlock title="Xe ra" total={stats.exitTotal} items={stats.exitedCounts} />
      <DashboardStatBlock
        title="Trong bãi"
        total={stats.insideTotal}
        totalLabel={`${stats.insideTotal}/5000`}
        items={stats.insideCounts}
        capacityByType={{ twoWheeler: 3500, fourWheeler: 1000, bicycle: 500 }}
      />
      <RevenueCard value={formatMoney(stats.revenue || 0)} />
    </header>
  );
};

export default Header;
