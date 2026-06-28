import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { staffApi } from "../../../infrastructure/api";
import { APP_ROUTES } from "../../../shared/constants/api";
import {
  DASHBOARD_REFRESH_INTERVAL_MS,
  STAFF_MESSAGES,
  STAFF_PANEL,
  STAFF_PANEL_TITLES,
  STAFF_SHORTCUTS,
  TOAST_TIMEOUT_MS,
  TOAST_TYPE,
} from "../constants";
import { useAuth } from "../../../app/providers/AuthContext";
import {
  clearPendingShiftHandover,
  isReceivableByStaff,
  readPendingShiftHandover,
  savePendingShiftHandover,
} from "../utils";
import { buildVehicleStats, getCustomerType } from "../utils";
import { useClock } from "./useClock";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts";

export const useStaffDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const clock = useClock();

  const [pendingEntries, setPendingEntries] = useState([]);
  const [parkedVehicles, setParkedVehicles] = useState([]);
  const [dashboardSnapshot, setDashboardSnapshot] = useState(null);
  const [hikvisionMonitor, setHikvisionMonitor] = useState(null);
  const [hikvisionCameraContext, setHikvisionCameraContext] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [activePanel, setActivePanel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);
  const [isRestartConfirmOpen, setIsRestartConfirmOpen] = useState(false);
  const [pendingShiftHandover, setPendingShiftHandover] = useState(null);
  const messageTimerRef = useRef(null);

  const activeSessions = useMemo(
    () =>
      parkedVehicles.filter((vehicle) => vehicle.sessionStatus !== "completed"),
    [parkedVehicles],
  );

  const completedSessions = useMemo(
    () =>
      parkedVehicles.filter((vehicle) => vehicle.sessionStatus === "completed"),
    [parkedVehicles],
  );

  const focusedVehicle = selectedVehicle;

  const dashboardVehicles = useMemo(
    () => [...pendingEntries, ...activeSessions, ...completedSessions],
    [activeSessions, completedSessions, pendingEntries],
  );

  // Trạng thái hiển thị thực tế trên màn hình (có thể bị ẩn sau timeout)
  const [displayEntryVehicle, setDisplayEntryVehicle] = useState(null);
  const [displayExitVehicle, setDisplayExitVehicle] = useState(null);
  const lastEntryIdRef = useRef(null);
  const lastExitIdRef = useRef(null);

  useEffect(() => {
    const latestEntry = pendingEntries[0] || activeSessions[0] || null;
    const latestExit = completedSessions[0] || null;

    // 🚀 LẦN ĐẦU TIÊN MỞ MÁY: Chỉ ghi nhớ ID, không hiện thông báo
    if (!lastEntryIdRef.current && latestEntry) {
      lastEntryIdRef.current = latestEntry._id;
      return;
    }
    if (!lastExitIdRef.current && latestExit) {
      lastExitIdRef.current = latestExit._id;
      return;
    }

    // Nếu có xe THỰC SỰ MỚI (khác ID đã nhớ)
    if (latestEntry && latestEntry._id !== lastEntryIdRef.current) {
      lastEntryIdRef.current = latestEntry._id;
      setDisplayEntryVehicle(latestEntry);
      setTimeout(() => {
         setDisplayEntryVehicle(current => current?._id === latestEntry._id ? null : current);
      }, 20000);
    }

    if (latestExit && latestExit._id !== lastExitIdRef.current) {
      lastExitIdRef.current = latestExit._id;
      setDisplayExitVehicle(latestExit);
      setTimeout(() => {
         setDisplayExitVehicle(current => current?._id === latestExit._id ? null : current);
      }, 20000);
    }
  }, [pendingEntries, activeSessions, completedSessions]);

  // Lấy xe mới nhất cho từng làn
  const latestEntryVehicle = pendingEntries[0] || activeSessions[0] || null;
  const latestExitVehicle = completedSessions[0] || null;

  const computedDashboardStats = useMemo(() => {
    const entryVehicles = [...pendingEntries, ...activeSessions];
    const estimatedRevenue = parkedVehicles.reduce(
      (sum, vehicle) =>
        sum +
        Number(vehicle.amount || vehicle.totalAmount || vehicle.fineAmount || 0),
      0,
    );

    return {
      entry: buildVehicleStats(entryVehicles),
      exit: buildVehicleStats(completedSessions),
      inside: buildVehicleStats(activeSessions),
      capacityByType: {
        bicycle: 0,
        car: 0,
        motorbike: 0,
      },
      revenue: estimatedRevenue,
    };
  }, [activeSessions, completedSessions, parkedVehicles, pendingEntries]);

  const dashboardStats = dashboardSnapshot?.stats || computedDashboardStats;
  const customerType = useMemo(
    () => getCustomerType(focusedVehicle),
    [focusedVehicle],
  );
  const hasReceivableShift = useMemo(
    () => isReceivableByStaff(pendingShiftHandover, user),
    [pendingShiftHandover, user],
  );

  const clearMessage = useCallback(() => {
    if (messageTimerRef.current) {
      window.clearTimeout(messageTimerRef.current);
      messageTimerRef.current = null;
    }

    setMessage(null);
  }, []);

  const showMessage = useCallback((type, text) => {
    if (messageTimerRef.current) {
      window.clearTimeout(messageTimerRef.current);
    }

    setMessage({ type, text });
    messageTimerRef.current = window.setTimeout(() => {
      setMessage(null);
      messageTimerRef.current = null;
    }, TOAST_TIMEOUT_MS);
  }, []);

  const showPanelOpenedMessage = useCallback(
    (panel) => {
      const panelTitle = STAFF_PANEL_TITLES[panel];
      if (!panelTitle) return;

      showMessage(TOAST_TYPE.success, `${panelTitle} đã mở`);
    },
    [showMessage],
  );

  const togglePanel = useCallback(
    (panel) => {
      setActivePanel((current) => (current === panel ? null : panel));
    },
    [],
  );

  const refreshData = useCallback(async () => {
    try {
      setLoading(true);
      const [dashboardResponse, hikvisionResponse] = await Promise.allSettled([
        staffApi.getDashboardSummary(),
        staffApi.getHikvisionMonitor(),
      ]);
      if (dashboardResponse.status !== "fulfilled") {
        showMessage(
          TOAST_TYPE.error,
          dashboardResponse.reason?.response?.data?.message ||
          STAFF_MESSAGES.dashboardLoadFailed,
        );
      } else if (hikvisionResponse.status !== "fulfilled") {
        showMessage(
          TOAST_TYPE.error,
          hikvisionResponse.reason?.response?.data?.message ||
          STAFF_MESSAGES.hikvisionLoadFailed,
        );
      }
      const dashboardData =
        dashboardResponse.status === "fulfilled"
          ? dashboardResponse.value.data?.data || {}
          : {};
      const activeVehicles = Array.isArray(dashboardData.parkedVehicles)
        ? dashboardData.parkedVehicles
        : [];
      const recentExits = Array.isArray(dashboardData.recentExits)
        ? dashboardData.recentExits
        : [];

      setPendingEntries(
        Array.isArray(dashboardData.pendingEntries)
          ? dashboardData.pendingEntries
          : [],
      );
      setParkedVehicles([...activeVehicles, ...recentExits]);
      setDashboardSnapshot(dashboardData);
      const monitorData =
        hikvisionResponse.status === "fulfilled"
          ? hikvisionResponse.value.data?.data || null
          : null;
      setHikvisionMonitor(monitorData);

      const primaryCamera = Array.isArray(monitorData?.devices)
        ? monitorData.devices.find((device) => device.type === "camera")
        : null;

      if (primaryCamera?._id) {
        try {
          const cameraContextResponse = await staffApi.getHikvisionCameraContext(
            primaryCamera._id,
            primaryCamera.parkingId?._id || primaryCamera.parkingId || "",
          );
          setHikvisionCameraContext(cameraContextResponse.data?.data || null);
        } catch (cameraContextError) {
          setHikvisionCameraContext(null);
          showMessage(
            TOAST_TYPE.error,
            cameraContextError.response?.data?.message ||
            "Không thể tải thông tin camera Hikvision",
          );
        }
      } else {
        setHikvisionCameraContext(null);
      }

      setPendingShiftHandover(readPendingShiftHandover());
    } catch (error) {
      showMessage(
        TOAST_TYPE.error,
        error.response?.data?.message || STAFF_MESSAGES.dashboardLoadFailed,
      );
    } finally {
      setLoading(false);
    }
  }, [showMessage]);

  const handleShowLatestVehicle = useCallback(() => {
    if (activePanel === STAFF_PANEL.latest) {
      setActivePanel(null);
      return;
    }

    const latestVehicle =
      pendingEntries[0] || activeSessions[0] || completedSessions[0];

    if (latestVehicle) {
      togglePanel(STAFF_PANEL.latest);
      showPanelOpenedMessage(STAFF_PANEL.latest);
      return;
    }

    togglePanel(STAFF_PANEL.latest);
    showMessage(TOAST_TYPE.error, STAFF_MESSAGES.latestVehicleEmpty);
  }, [
    activeSessions,
    completedSessions,
    activePanel,
    pendingEntries,
    showMessage,
    showPanelOpenedMessage,
    togglePanel,
  ]);

  const handleLookupShortcut = useCallback(() => {
    togglePanel(STAFF_PANEL.lookup);
    showPanelOpenedMessage(STAFF_PANEL.lookup);
  }, [showPanelOpenedMessage, togglePanel]);

  const handleHandoverShift = useCallback(() => {
    if (activePanel === STAFF_PANEL.handover || activePanel === STAFF_PANEL.receive) {
      setActivePanel(null);
      return;
    }

    if (hasReceivableShift) {
      togglePanel(STAFF_PANEL.receive);
      showPanelOpenedMessage(STAFF_PANEL.receive);
      return;
    }

    togglePanel(STAFF_PANEL.handover);
    showPanelOpenedMessage(STAFF_PANEL.handover);
  }, [activePanel, hasReceivableShift, showPanelOpenedMessage, togglePanel]);

  const submitShiftHandover = useCallback(
    (record) => {
      savePendingShiftHandover(record);
      setPendingShiftHandover(record);
      setActivePanel(null);
      logout();
      navigate(APP_ROUTES.login);
    },
    [logout, navigate],
  );

  const receiveShiftHandover = useCallback(() => {
    clearPendingShiftHandover();
    setPendingShiftHandover(null);
    setActivePanel(null);
    showMessage(TOAST_TYPE.success, STAFF_MESSAGES.receiveSuccess);
  }, [showMessage]);

  const handleShowStats = useCallback(() => {
    togglePanel(STAFF_PANEL.stats);
    showPanelOpenedMessage(STAFF_PANEL.stats);
  }, [showPanelOpenedMessage, togglePanel]);

  const handleOpenHikvisionBarrier = useCallback(
    async (device, event = null) => {
      if (!device?._id) {
        showMessage(TOAST_TYPE.error, "Barrier device is missing");
        return;
      }

      try {
        await staffApi.triggerHikvisionBarrier(device._id, {
          parkingId: device.parkingId?._id || device.parkingId || "",
          reason: event?.plateNumber
            ? `ANPR ${event.plateNumber}`
            : "Manual open from staff web",
          payload: event || {},
        });

        showMessage(TOAST_TYPE.success, "Barrier open command sent");
        refreshData();
      } catch (error) {
        showMessage(
          TOAST_TYPE.error,
          error.response?.data?.message || "Cannot open barrier",
        );
      }
    },
    [refreshData, showMessage],
  );

  const confirmRestartApp = useCallback(() => {
    setIsRestartConfirmOpen(false);
    window.location.reload();
  }, []);

  const handleRestartApp = useCallback(() => {
    setIsRestartConfirmOpen(true);
  }, []);

  const cancelRestartApp = useCallback(() => {
    setIsRestartConfirmOpen(false);
  }, []);

  const handleCloseApp = useCallback(() => {
    setIsCloseConfirmOpen(true);
  }, []);

  const cancelCloseApp = useCallback(() => {
    setIsCloseConfirmOpen(false);
  }, []);

  const confirmCloseApp = useCallback(() => {
    setIsCloseConfirmOpen(false);
    logout();
    navigate(APP_ROUTES.login);
  }, [logout, navigate]);

  useEffect(() => {
    if (!user || user.role !== "staff") {
      navigate(APP_ROUTES.login);
      return undefined;
    }

    setPendingShiftHandover(readPendingShiftHandover());
    refreshData();
    const interval = window.setInterval(refreshData, DASHBOARD_REFRESH_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [navigate, refreshData, user]);

  // Tự động mở bảng nhận bàn giao nếu có ca đang chờ (Vô hiệu hóa theo yêu cầu người dùng)
  /*
  useEffect(() => {
    if (!user || !pendingShiftHandover) return;
    if (!isReceivableByStaff(pendingShiftHandover, user)) return;

    setActivePanel((current) =>
      current === STAFF_PANEL.receive ? current : STAFF_PANEL.receive,
    );
  }, [pendingShiftHandover, user]);
  */

  useEffect(
    () => () => {
      if (messageTimerRef.current) {
        window.clearTimeout(messageTimerRef.current);
      }
    },
    [],
  );

  useKeyboardShortcuts({
    [STAFF_SHORTCUTS.closeApp]: handleCloseApp,
    [STAFF_SHORTCUTS.showStats]: handleShowStats,
    [STAFF_SHORTCUTS.lookup]: handleLookupShortcut,
    [STAFF_SHORTCUTS.latestVehicle]: handleShowLatestVehicle,
    [STAFF_SHORTCUTS.restartApp]: handleRestartApp,
    [STAFF_SHORTCUTS.handover]: handleHandoverShift,
  });

  return {
    activePanel,
    clock,
    currentStaff: user,
    customerType,
    dashboardSnapshot,
    dashboardStats,
    dashboardVehicles,
    hikvisionMonitor,
    hikvisionCameraContext,
    latestEntryVehicle: displayEntryVehicle,
    latestExitVehicle: displayExitVehicle,
    loading,
    message,
    pendingShiftHandover,
    receiveShiftHandover,
    refreshData,
    setActivePanel,
    setSelectedVehicle,
    submitShiftHandover,
    handleCloseApp,
    handleHandoverShift,
    handleOpenHikvisionBarrier,
    handleLookupShortcut,
    handleRestartApp,
    handleShowLatestVehicle,
    handleShowStats,
    isCloseConfirmOpen,
    isRestartConfirmOpen,
    cancelCloseApp,
    cancelRestartApp,
    confirmCloseApp,
    confirmRestartApp,
  };
};
