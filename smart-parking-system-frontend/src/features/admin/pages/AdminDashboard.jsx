import React, { useEffect, useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useAuth } from "../../../app/providers/AuthContext";
import FeatureWorkspace from "../components/FeatureWorkspace";
import Footer from "../components/footer/Footer";
import Header from "../components/header/Header";
import OperationsMenu from "../components/OperationsMenu";
import Cards from "./Cards";
import Booking from "./Booking";
import TraCuuXe from "./TraCuuXe";
import BaiXe from "./BaiXe";
import GiaVe from "./GiaVe";
import NhatKy from "./NhatKy";
import PhanHoi from "./PhanHoi";
import ThietBi from "./ThietBi";
import ThongKeChung from "./ThongKeChung";
import TongQuan from "./TongQuan";
import XeLe from "./XeLe";
import XeThang from "./XeThang";
import NguoiDung from "./NguoiDung";
import HeThong from "./HeThong";
import SlotManagement from "./SlotManagement";
import { adminFeatureConfigs, adminModules } from "../constants";
import { useAdminManagementData } from "../hooks/useAdminManagementData";

const modules = adminModules;

const AdminDashboard = () => {
  const { logout } = useAuth();
  const [activeModule, setActiveModule] = useState("operations");
  const [searchRequestKey, setSearchRequestKey] = useState(0);
  const dashboard = useAdminManagementData();
  const activeModuleLabel = modules.find((module) => module.id === activeModule)?.label || "Nghiệp vụ";

  const openSearch = () => setSearchRequestKey((current) => current + 1);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "F1") {
        event.preventDefault();
        logout();
      }

      if (event.key === "F2") {
        event.preventDefault();
        setActiveModule("operations");
      }

      if (event.key === "F3") {
        event.preventDefault();
        openSearch();
      }

      if (event.key === "F5") {
        event.preventDefault();
        dashboard.refreshData();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dashboard, logout]);

  if (dashboard.loading && !dashboard.summary) {
    return (
      <div
        style={{
          display: "grid",
          minHeight: "100vh",
          placeItems: "center",
          background: "#eef2f6",
          color: "#152033",
          textAlign: "center",
        }}
      >
        <div>
          <p>Đang tải dữ liệu máy quản lý...</p>
        </div>
      </div>
    );
  }

  const featureConfig = adminFeatureConfigs[activeModule];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateRows: "auto minmax(0, 1fr) auto",
        height: "100vh",
        overflow: "hidden",
        background: "var(--color-page)",
        color: "var(--color-text)",
      }}
    >
      <Header
        message={dashboard.message}
        headerStats={dashboard.headerStats}
        modules={modules}
        onChangeModule={setActiveModule}
        searchRequestKey={searchRequestKey}
      />

      <main
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          width: "100%",
          minHeight: 0,
          overflow: "auto",
          margin: "0 auto",
          padding: 20,
          boxSizing: "border-box",
          gap: 16
        }}
      >
        {activeModule !== "operations" && (
          <button
            type="button"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              minHeight: 32,
              width: "fit-content",
              padding: "6px 12px",
              border: "1px solid var(--color-border)",
              borderRadius: 8,
              background: "#ffffff",
              color: "var(--color-primary)",
              boxShadow: "0 2px 6px rgba(15, 23, 42, 0.05)",
              fontSize: 12,
              fontWeight: 800,
              cursor: "pointer",
              transition: "all 0.2s"
            }}
            onClick={() => setActiveModule("operations")}
          >
            <FiArrowLeft />
            <span>QUAY LẠI NGHIỆP VỤ</span>
          </button>
        )}

        {activeModule === "operations" && (
          <OperationsMenu onNavigate={setActiveModule} />
        )}

        {featureConfig &&
          !["cards", "booking", "vehicleLookup", "monthlyTicket", "visitTicket", "pricing",
            "parkingLots", "devices", "feedback", "users", "systemConfig", "systemLogs",
            "lostCardLog", "monthlyLog", "loginLog", "priceLog", "visitTicketLog", "slotManagement"].includes(activeModule) && (
            <FeatureWorkspace config={featureConfig} />
          )}

        {activeModule === "overview" && (
          <TongQuan
            summary={dashboard.summary}
            vehicleStats={dashboard.vehicleStats}
            revenueStats={dashboard.revenueStats}
            parkingLots={dashboard.parkingLots}
            deviceSummary={dashboard.deviceSummary}
            operations={dashboard.operations}
          />
        )}

        {activeModule === "cards" && (
          <Cards
            cards={dashboard.cards}
            parkingLots={dashboard.parkingLots}
            loading={dashboard.loading}
            refreshData={dashboard.refreshData}
            showMessage={dashboard.showMessage}
          />
        )}

        {activeModule === "booking" && (
          <Booking
            operations={dashboard.operations}
            loading={dashboard.loading}
          />
        )}

        {activeModule === "vehicleLookup" && (
          <TraCuuXe
            visitorVehicles={dashboard.visitorVehicles}
            loading={dashboard.loading}
          />
        )}

        {activeModule === "monthlyTicket" && (
          <XeThang
            monthlyVehicles={dashboard.monthlyVehicles}
            parkingLots={dashboard.parkingLots}
            loading={dashboard.loading}
            setLoading={dashboard.setLoading}
            showMessage={dashboard.showMessage}
            refreshData={dashboard.refreshData}
          />
        )}

        {activeModule === "visitTicket" && (
          <XeLe visitorVehicles={dashboard.visitorVehicles} />
        )}

        {activeModule === "pricing" && (
          <GiaVe
            loading={dashboard.loading}
            parkingLots={dashboard.parkingLots}
            setLoading={dashboard.setLoading}
            showMessage={dashboard.showMessage}
            refreshData={dashboard.refreshData}
          />
        )}

        {activeModule === "generalStats" && (
          <ThongKeChung
            monthlyVehicles={dashboard.monthlyVehicles}
            summary={dashboard.summary}
            visitorVehicles={dashboard.visitorVehicles}
            operations={dashboard.operations}
            parkingLots={dashboard.parkingLots}
          />
        )}

        {activeModule === "parkingLots" && (
          <BaiXe
            parkingLots={dashboard.parkingLots}
            parkingPerformance={dashboard.parkingPerformance}
            loading={dashboard.loading}
            setLoading={dashboard.setLoading}
            showMessage={dashboard.showMessage}
            refreshData={dashboard.refreshData}
          />
        )}

        {activeModule === "devices" && (
          <ThietBi
            devices={dashboard.devices}
            parkingLots={dashboard.parkingLots}
            deviceSummary={dashboard.deviceSummary}
            loading={dashboard.loading}
            setLoading={dashboard.setLoading}
            showMessage={dashboard.showMessage}
            refreshData={dashboard.refreshDevices}
          />
        )}

        {activeModule === "feedback" && (
          <PhanHoi
            feedbacks={dashboard.feedbacks}
            setLoading={dashboard.setLoading}
            showMessage={dashboard.showMessage}
            refreshData={dashboard.refreshData}
          />
        )}

        {activeModule === "users" && (
          <NguoiDung />
        )}

        {activeModule === "slotManagement" && (
          <SlotManagement
            parkingLots={dashboard.parkingLots}
            showMessage={dashboard.showMessage}
            refreshData={dashboard.refreshData}
          />
        )}

        {activeModule === "systemConfig" && (
          <HeThong />
        )}

        {(activeModule === "systemLogs" ||
          activeModule === "lostCardLog" ||
          activeModule === "monthlyLog" ||
          activeModule === "loginLog" ||
          activeModule === "priceLog" ||
          activeModule === "visitTicketLog") && (
          <NhatKy
            activeTab={activeModule}
            cards={dashboard.cards}
            monthlyVehicles={dashboard.monthlyVehicles}
            visitorVehicles={dashboard.visitorVehicles}
            operations={dashboard.operations}
          />
        )}
      </main>

      <Footer
        activeModuleLabel={activeModuleLabel}
        loading={dashboard.loading}
        onCloseApp={logout}
        onGoHome={() => setActiveModule("operations")}
        onOpenSearch={openSearch}
        onRefresh={dashboard.refreshData}
      />
    </div>
  );
};

export default AdminDashboard;
