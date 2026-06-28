import CloseAppConfirmModal from "../components/CloseConfirmModal";
import ConsoleFooter from "../components/footer/Footer";
import ConsoleHeader from "../components/header/Header";
import LaneMediaGrid from "../components/LaneMediaGrid";
import StaffSidePanel from "../components/StaffSidePanel";
import VehicleInfoPanel from "../components/VehicleInfoPanel";
import { useStaffDashboard } from "../hooks/useStaffDashboard";

const StaffDashboard = () => {
  const dashboard = useStaffDashboard();
  const hasSidePanel = Boolean(dashboard.activePanel);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateRows: "auto minmax(0, 1fr) auto",
        minHeight: "100vh",
        height: "100vh",
        overflow: "hidden",
        background: "var(--color-page)",
        color: "var(--color-text)",
      }}
    >
      <ConsoleHeader
        dashboardStats={dashboard.dashboardStats}
        message={dashboard.message}
      />

      <main
        style={{
          display: "grid",
          gridTemplateColumns: hasSidePanel
            ? "minmax(0, 1fr) var(--staff-panel-width)"
            : "minmax(0, 1fr)",
          gridTemplateRows: "minmax(0, 1fr)",
          gap: "var(--staff-layout-gap)",
          width: "100%",
          minHeight: 0,
          boxSizing: "border-box",
          margin: "var(--staff-main-margin-y) 0",
          padding: "0 var(--staff-main-padding-x)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateRows: "minmax(0, 1.6fr) minmax(240px, 0.65fr)",
            gap: "var(--staff-layout-gap)",
            minHeight: 0,
            height: "100%",
          }}
        >
          <LaneMediaGrid 
            shouldCollapseLanes={false} 
            devices={dashboard.hikvisionMonitor?.devices || []} 
            latestEntryVehicle={dashboard.latestEntryVehicle}
            latestExitVehicle={dashboard.latestExitVehicle}
          />
          <VehicleInfoPanel
            latestEntryVehicle={dashboard.latestEntryVehicle}
            latestExitVehicle={dashboard.latestExitVehicle}
            hasSidePanel={hasSidePanel}
            isDesktopCompact={false}
            isDesktopWide={true}
            isLargeDesktop={false}
            shouldStackCards={false}
          />
        </div>

        <StaffSidePanel
          dashboardStats={dashboard.dashboardStats}
          dashboardSnapshot={dashboard.dashboardSnapshot}
          currentStaff={dashboard.currentStaff}
          hikvisionCameraContext={dashboard.hikvisionCameraContext}
          hikvisionMonitor={dashboard.hikvisionMonitor}
          mode={dashboard.activePanel}
          onClose={() => dashboard.setActivePanel(null)}
          onOpenHikvisionBarrier={dashboard.handleOpenHikvisionBarrier}
          onReceiveShift={dashboard.receiveShiftHandover}
          onSubmitHandover={dashboard.submitShiftHandover}
          pendingShiftHandover={dashboard.pendingShiftHandover}
          vehicles={dashboard.dashboardVehicles}
        />
      </main>

      <ConsoleFooter
        clock={dashboard.clock}
        loading={dashboard.loading}
        onCloseApp={dashboard.handleCloseApp}
        onHandoverShift={dashboard.handleHandoverShift}
        onLookup={dashboard.handleLookupShortcut}
        onRestart={dashboard.handleRestartApp}
        onShowLatestVehicle={dashboard.handleShowLatestVehicle}
        onShowStats={dashboard.handleShowStats}
      />

      <CloseAppConfirmModal
        isOpen={dashboard.isCloseConfirmOpen}
        onCancel={dashboard.cancelCloseApp}
        onConfirm={dashboard.confirmCloseApp}
      />
      <CloseAppConfirmModal
        confirmLabel="Khởi động lại"
        description="Bạn có chắc muốn khởi động lại phần mềm không?"
        isOpen={dashboard.isRestartConfirmOpen}
        onCancel={dashboard.cancelRestartApp}
        onConfirm={dashboard.confirmRestartApp}
        title="Xác nhận khởi động lại"
      />
    </div>
  );
};

export default StaffDashboard;
