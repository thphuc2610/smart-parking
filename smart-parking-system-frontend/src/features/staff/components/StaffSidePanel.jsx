import { STAFF_PANEL, STAFF_PANEL_TITLES } from "../constants";
import HandoverSection from "./panel/HandoverSection";
import LatestSection from "./panel/LatestSection";
import LookupSection from "./panel/LookupSection";
import ReceiveSection from "./panel/ReceiveSection";
import StatsSection from "./panel/StatsSection";

const StaffSidePanel = ({
  currentStaff,
  dashboardSnapshot,
  dashboardStats,
  hikvisionCameraContext,
  hikvisionMonitor,
  mode,
  onClose,
  onOpenHikvisionBarrier,
  onReceiveShift,
  onSubmitHandover,
  pendingShiftHandover,
  vehicles,
}) => {
  if (!mode) return null;
  const isScrollableMode =
    mode === STAFF_PANEL.stats ||
    mode === STAFF_PANEL.handover;

  return (
    <aside
      aria-label={STAFF_PANEL_TITLES[mode]}
      style={{
        display: "grid",
        gridTemplateRows: "auto minmax(0, 1fr)",
        gap: 12,
        minWidth: 0,
        minHeight: 0,
        height: "100%",
        padding: 12,
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-md)",
        background: "var(--color-surface)",
        boxShadow: "var(--shadow-panel)",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 10,
          alignItems: "center",
        }}
      >
        <h2
          style={{
            margin: 0,
            color: "var(--color-text)",
            fontSize: 22,
            fontWeight: 800,
            lineHeight: 1,
            overflowWrap: "anywhere",
            textTransform: "uppercase"
          }}
        >
          {STAFF_PANEL_TITLES[mode]}
        </h2>
        <button
          type="button"
          aria-label="Đóng"
          onClick={onClose}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 34,
            height: 34,
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-sm)",
            background: "var(--color-surface)",
            color: "var(--color-text)",
            cursor: "pointer",
            fontSize: 18,
            fontWeight: 800,
            lineHeight: 1,
          }}
        >
          x
        </button>
      </div>

      <div
        style={{
          display: "grid",
          minHeight: 0,
          height: "100%",
          overflow: isScrollableMode ? "auto" : "hidden",
          paddingRight: isScrollableMode ? 2 : 0,
        }}
      >
        {mode === STAFF_PANEL.handover && (
          <HandoverSection
            currentStaff={currentStaff}
            dashboardSnapshot={dashboardSnapshot}
            dashboardStats={dashboardStats}
            onSubmit={onSubmitHandover}
            vehicles={vehicles}
          />
        )}
        {mode === STAFF_PANEL.receive && (
          <ReceiveSection
            currentStaff={currentStaff}
            handoverRecord={pendingShiftHandover}
            onReceive={onReceiveShift}
          />
        )}
        {mode === STAFF_PANEL.stats && (
          <StatsSection
            currentStaff={currentStaff}
            dashboardSnapshot={dashboardSnapshot}
            dashboardStats={dashboardStats}
            hikvisionCameraContext={hikvisionCameraContext}
            hikvisionMonitor={hikvisionMonitor}
            onOpenHikvisionBarrier={onOpenHikvisionBarrier}
            vehicles={vehicles}
          />
        )}
        {mode === STAFF_PANEL.lookup && <LookupSection vehicles={vehicles} />}
        {mode === STAFF_PANEL.latest && <LatestSection vehicles={vehicles} />}
      </div>
    </aside>
  );
};

export default StaffSidePanel;
