import React, { useMemo } from "react";
import StatsSection from "../../staff/components/panel/StatsSection";

const mapMonthlyCard = (card) => ({
  _id: card._id,
  vehicleType: card.vehicleId?.vehicleType || "twoWheeler",
  vehicleNumber: card.vehicleId?.vehicleNumber || card.vehicleNumber || "",
  customerName: card.userId?.name || "",
  customerPhone: card.userId?.phone || "",
  cardCode: card.cardCode || "",
  ticketType: "monthly",
  bookingType: "monthly",
  customerType: "monthly",
  sessionStatus: card.returnedAt ? "completed" : "active",
  returnedAt: card.returnedAt || "",
  entryTime: card.createdAt || card.updatedAt || card.expiredAt || "",
  exitTime: card.returnedAt || "",
  totalAmount: Number(card.depositAmount || 0),
  amount: Number(card.depositAmount || 0),
  paymentMethod: "card",
  parkingId: card.parkingId,
  slotId: card.slotId,
  staffId: card.staffId,
  createdAt: card.createdAt || card.updatedAt || new Date().toISOString(),
});

const mapVisitorSession = (session) => ({
  ...session,
  ticketType: session.ticketType || "visitor",
  bookingType: session.bookingType || "walkin",
  customerType: session.customerType || "visitor",
  totalAmount: Number(session.totalAmount || 0),
  amount: Number(session.totalAmount || session.amount || 0),
});

const buildDashboardStats = (vehicles, summary) => ({
  entry: {
    total: vehicles.length,
  },
  exit: {
    total: vehicles.filter((vehicle) => vehicle.sessionStatus === "completed" || vehicle.returnedAt).length,
  },
  inside: {
    total: vehicles.filter((vehicle) => !(vehicle.sessionStatus === "completed" || vehicle.returnedAt)).length,
  },
  revenue: Number(summary?.totalRevenue || vehicles.reduce((sum, vehicle) => sum + Number(vehicle.totalAmount || vehicle.amount || 0), 0)),
});

const AdminStatsSection = ({ currentStaff, summary, monthlyVehicles = [], visitorVehicles = [], operations = [], parkingLots = [], hikvisionMonitor = null, hikvisionCameraContext = null, onOpenHikvisionBarrier }) => {
  const vehicles = useMemo(
    () => [...visitorVehicles.map(mapVisitorSession), ...monthlyVehicles.map(mapMonthlyCard)],
    [monthlyVehicles, visitorVehicles]
  );

  const dashboardStats = useMemo(() => buildDashboardStats(vehicles, summary), [summary, vehicles]);

  const dashboardSnapshot = useMemo(
    () => ({
      shift: {
        name: "Tổng hợp",
        revenue: dashboardStats.revenue,
        totalRevenue: dashboardStats.revenue,
        vehicleCount: vehicles.length,
        totalVehicles: vehicles.length,
        vehicles,
        staffName: currentStaff?.name || "",
        startTime: new Date().toISOString(),
      },
      currentShift: {
        name: "Tổng hợp",
        revenue: dashboardStats.revenue,
        totalRevenue: dashboardStats.revenue,
        vehicleCount: vehicles.length,
        totalVehicles: vehicles.length,
        vehicles,
        staffName: currentStaff?.name || "",
        startTime: new Date().toISOString(),
      },
      lostTicketCount: 0,
      manualBarrierOpenCount: 0,
      manualBarrierCount: 0,
    }),
    [currentStaff?.name, dashboardStats.revenue, vehicles]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
      <h2 style={{ margin: "0 0 4px 4px", fontSize: 20, fontWeight: 800 }}>BÁO CÁO THỐNG KÊ</h2>
      <StatsSection
        currentStaff={currentStaff || null}
        dashboardSnapshot={dashboardSnapshot}
        dashboardStats={dashboardStats}
        hikvisionCameraContext={hikvisionCameraContext}
        hikvisionMonitor={hikvisionMonitor}
        onOpenHikvisionBarrier={onOpenHikvisionBarrier}
        vehicles={vehicles}
      />
    </div>
  );
};

export default AdminStatsSection;
