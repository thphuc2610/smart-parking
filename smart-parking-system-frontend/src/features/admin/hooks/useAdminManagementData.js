import { useCallback, useEffect, useMemo, useState } from "react";
import { adminService, deviceService, parkingService, staffService } from "../../../infrastructure/api";
import { getVehicleTypeLabel } from "../utils";

const emptyOperations = {
  recentBookings: [],
  recentPayments: [],
  activeSessions: 0,
  overdueSessions: 0,
};

const emptyCollections = {
  summary: null,
  vehicleStats: [],
  revenueStats: [],
  bookingTrends: [],
  hourlyTrends: [],
  fineStats: null,
  parkingPerformance: [],
  feedbacks: [],
  parkingLots: [],
  devices: [],
  monthlyVehicles: [],
  visitorVehicles: [],
  operations: emptyOperations,
  staffSummary: null,
};

export const useAdminManagementData = () => {
  const [data, setData] = useState(emptyCollections);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const showMessage = useCallback((type, text) => {
    setMessage({ type, text });
    window.setTimeout(() => setMessage(null), 4500);
  }, []);

  const refreshDevices = useCallback(async () => {
    try {
      const res = await deviceService.getDevices();
      setData(prev => ({ ...prev, devices: res.data.data || [] }));
    } catch (error) {
      console.error("Error refreshing devices:", error);
    }
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [
        summaryRes,
        staffSummaryRes,
        vehicleRes,
        revenueRes,
        bookingRes,
        hourlyRes,
        fineRes,
        parkingRes,
        feedbackRes,
        allParkingRes,
        deviceRes,
        monthlyRes,
        visitorRes,
        operationRes,
        cardsRes,
      ] = await Promise.all([
        adminService.getDashboardSummary(),
        staffService.getDashboardSummary(),
        adminService.getVehicleStats(),
        adminService.getRevenueStats(7),
        adminService.getBookingTrends(7),
        adminService.getHourlyTrends(),
        adminService.getFineStats(),
        adminService.getParkingPerformance(),
        adminService.getAllFeedback(),
        parkingService.getAllParking(),
        deviceService.getDevices(),
        adminService.getMonthlyVehicles({ limit: 50 }),
        adminService.getVisitorVehicles({ limit: 50 }),
        adminService.getOperations(),
        adminService.getCards({ limit: 100 }),
      ]);

      setData({
        summary: summaryRes.data.data,
        vehicleStats: (vehicleRes.data.data.byType || []).map((item) => ({
          ...item,
          name: getVehicleTypeLabel(item.vehicleType),
        })),
        revenueStats: revenueRes.data.data.dailyBreakdown || [],
        bookingTrends: bookingRes.data.data.trends || [],
        hourlyTrends: hourlyRes.data.data || [],
        fineStats: fineRes.data.data,
        parkingPerformance: parkingRes.data.data || [],
        feedbacks: feedbackRes.data.data || [],
        parkingLots: allParkingRes.data.data || [],
        devices: deviceRes.data.data || [],
        monthlyVehicles: monthlyRes.data.data || [],
        visitorVehicles: visitorRes.data.data || [],
        operations: operationRes.data.data || emptyOperations,
        staffSummary: staffSummaryRes.data.data || null,
        cards: cardsRes.data.data || [],
      });
    } catch (error) {
      showMessage("error", error.response?.data?.message || "Không thể tải dữ liệu quản trị");
    } finally {
      setLoading(false);
    }
  }, [showMessage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const deviceSummary = useMemo(() => {
    const online = data.devices.filter((device) => device.status === "online").length;
    const maintenance = data.devices.filter((device) => device.status === "maintenance").length;
    return {
      total: data.devices.length,
      online,
      offline: data.devices.length - online - maintenance,
      maintenance,
    };
  }, [data.devices]);

  const headerStats = useMemo(() => {
    const raw = data.staffSummary?.stats;

    if (raw) {
      return {
        entryCounts: {
          fourWheeler: raw.entry?.fourWheeler || 0,
          twoWheeler: raw.entry?.twoWheeler || 0,
          bicycle: raw.entry?.bicycle || 0,
        },
        exitedCounts: {
          fourWheeler: raw.exit?.fourWheeler || 0,
          twoWheeler: raw.exit?.twoWheeler || 0,
          bicycle: raw.exit?.bicycle || 0,
        },
        insideCounts: {
          fourWheeler: raw.inside?.fourWheeler || 0,
          twoWheeler: raw.inside?.twoWheeler || 0,
          bicycle: raw.inside?.bicycle || 0,
        },
        entryTotal: raw.entry?.total || 0,
        exitTotal: raw.exit?.total || 0,
        insideTotal: raw.inside?.total || 0,
        capacity: raw.capacity || 0,
        capacityByType: {
          fourWheeler: raw.capacityByType?.fourWheeler || 0,
          twoWheeler: raw.capacityByType?.twoWheeler || 0,
          bicycle: raw.capacityByType?.bicycle || 0,
        },
        revenue: raw.revenue || 0,
      };
    }

    return {
      entryCounts: { fourWheeler: 0, twoWheeler: 0, bicycle: 0 },
      exitedCounts: { fourWheeler: 0, twoWheeler: 0, bicycle: 0 },
      insideCounts: { fourWheeler: 0, twoWheeler: 0, bicycle: 0 },
      entryTotal: 0,
      exitTotal: 0,
      insideTotal: 0,
      capacity: 0,
      capacityByType: { fourWheeler: 0, twoWheeler: 0, bicycle: 0 },
      revenue: 0,
    };
  }, [data.staffSummary]);

  return {
    ...data,
    deviceSummary,
    headerStats,
    loading,
    message,
    setData,
    setLoading,
    showMessage,
    refreshData: loadData,
    refreshDevices,
  };
};
