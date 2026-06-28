import VehicleLaneCard from "./VehicleLaneCard";

const VehicleInfoPanel = ({
  latestEntryVehicle,
  latestExitVehicle,
  hasSidePanel = false,
  isDesktopCompact = false,
  isDesktopWide = false,
  isLargeDesktop = false,
  shouldStackCards = false,
}) => (
  <section
    aria-label="Thông tin xe"
    style={{
      display: "grid",
      gridTemplateRows: "minmax(0, 1fr)",
      gap: 10,
      minHeight: 0,
      height: "100%",
    }}
  >
    <div
      style={{
        display: "grid",
        gridTemplateColumns: shouldStackCards
          ? "minmax(0, 1fr)"
          : "var(--staff-vehicle-card-columns)",
        gridAutoRows: "minmax(0, 1fr)",
        gap: 10,
        alignItems: "stretch",
        minHeight: 0,
        height: "100%",
      }}
    >
      <VehicleLaneCard
        lane="entry"
        vehicle={latestEntryVehicle}
        hasSidePanel={hasSidePanel}
        isDesktopCompact={isDesktopCompact}
        isDesktopWide={isDesktopWide}
        isLargeDesktop={isLargeDesktop}
      />
      <VehicleLaneCard
        lane="exit"
        vehicle={latestExitVehicle}
        hasSidePanel={hasSidePanel}
        isDesktopCompact={isDesktopCompact}
        isDesktopWide={isDesktopWide}
        isLargeDesktop={isLargeDesktop}
      />
    </div>
  </section>
);

export default VehicleInfoPanel;
