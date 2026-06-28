import apiClient from "./client";
import { API_ENDPOINTS } from "../../shared/constants/api";

const getDashboardSummary = (params = {}) =>
  apiClient.get(API_ENDPOINTS.staff.dashboardSummary, { params });

const createVehicleEntry = (data) => apiClient.post(API_ENDPOINTS.staff.vehicleEntry, data);

const completeVehicleExit = (bookingId) =>
  apiClient.post(API_ENDPOINTS.staff.vehicleExit(bookingId));

const getPendingVehicleEntries = (parkingId, page, limit) =>
  apiClient.get(API_ENDPOINTS.staff.pendingVehicleEntries, {
    params: { parkingId, page, limit },
  });

const getVehiclesInside = (parkingId, page, limit) =>
  apiClient.get(API_ENDPOINTS.staff.vehiclesInside, {
    params: { parkingId, page, limit },
  });

const getParkingEntryDetails = (bookingId) =>
  apiClient.get(API_ENDPOINTS.staff.parkingEntry(bookingId));

const getVisitorVehicles = (params = {}) =>
  apiClient.get('/staff/visitor-vehicles', { params });

const getStaffUsers = () => apiClient.get('/staff/staff-users');

const getHikvisionMonitor = (parkingId, limit = 12) =>
  apiClient.get(API_ENDPOINTS.hikvision.monitor, {
    params: { parkingId, limit },
  });

const getHikvisionEvents = (parkingId, limit = 12) =>
  apiClient.get(API_ENDPOINTS.hikvision.events, {
    params: { parkingId, limit },
  });

const getHikvisionCameraContext = (deviceId, parkingId = "") =>
  apiClient.get(API_ENDPOINTS.hikvision.cameraContext(deviceId), {
    params: { parkingId },
  });

const recordHikvisionEvent = (data) =>
  apiClient.post(API_ENDPOINTS.hikvision.events, data);

const triggerHikvisionBarrier = (deviceId, data = {}) =>
  apiClient.post(API_ENDPOINTS.hikvision.openBarrier(deviceId), data);

const startHikvisionStream = (deviceId) =>
  apiClient.post(API_ENDPOINTS.hikvision.startStream(deviceId));

const reportSignalLoss = (deviceId) =>
  apiClient.post(`/devices/${deviceId}/signal-loss`);


export const staffApi = {
  getDashboardSummary,
  createVehicleEntry,
  completeVehicleExit,
  getPendingVehicleEntries,
  getVehiclesInside,
  getParkingEntryDetails,
  getVisitorVehicles,
  getStaffUsers,
  getHikvisionMonitor,
  getHikvisionEvents,
  getHikvisionCameraContext,
  recordHikvisionEvent,
  triggerHikvisionBarrier,
  startHikvisionStream,
  reportSignalLoss,

  // Alias cu de cac man hinh chua doi ten van tiep tuc hoat dong.
  getDashboard: getDashboardSummary,
  verifyParking: createVehicleEntry,
  markUnparked: completeVehicleExit,
  getPendingEntries: getPendingVehicleEntries,
  getParkedVehicles: getVehiclesInside,
  getBookingDetails: getParkingEntryDetails,
  getHikvisionDashboard: getHikvisionMonitor,
};
