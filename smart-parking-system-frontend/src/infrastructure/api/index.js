import apiClient from "./client";
import { API_ENDPOINTS } from "../../shared/constants/api";

export { authApi } from "./authApi";
export { deviceApi } from "./deviceApi";
export { staffApi } from "./staffApi";
export { default as apiClient } from "./client";

export const parkingService = {
  getAllParking: (page, limit, city) =>
    apiClient.get(API_ENDPOINTS.parking.all, { params: { page, limit, city } }),
  getNearbyParking: (lat, lon, radius) =>
    apiClient.get(API_ENDPOINTS.parking.nearby, { params: { lat, lon, radius } }),
  getParkingDetails: (parkingId) => apiClient.get(API_ENDPOINTS.parking.details(parkingId)),
  getParkingStats: (parkingId) => apiClient.get(API_ENDPOINTS.parking.stats(parkingId)),
  getSlotsByType: (parkingId, params = {}) =>
    apiClient.get(API_ENDPOINTS.parking.slotsByType(parkingId), { params }),
  createParking: (data) => apiClient.post(API_ENDPOINTS.parking.create, data),
  updateParking: (parkingId, data) => apiClient.put(API_ENDPOINTS.parking.update(parkingId), data),
  updateSlotStatus: (parkingId, slotId, data) =>
    apiClient.patch(API_ENDPOINTS.parking.updateSlotStatus(parkingId, slotId), data),
};

export const bookingService = {
  getNearestParking: (lat, lon, radius) =>
    apiClient.get(API_ENDPOINTS.booking.nearestParking, { params: { lat, lon, radius } }),
  getParkingSlots: (parkingId, vehicleType) =>
    apiClient.get(API_ENDPOINTS.booking.parkingSlots(parkingId), { params: { vehicleType } }),
  createBooking: (data) => apiClient.post(API_ENDPOINTS.booking.create, data),
  paymentQR: (bookingId) => apiClient.post(API_ENDPOINTS.booking.paymentQR(bookingId)),
  getUserBookings: (status, page, limit) =>
    apiClient.get(API_ENDPOINTS.booking.myBookings, { params: { status, page, limit } }),
  cancelBooking: (bookingId) => apiClient.post(API_ENDPOINTS.booking.cancel(bookingId)),
  checkOverstay: (bookingId) => apiClient.get(API_ENDPOINTS.booking.checkOverstay(bookingId)),
  exitParking: (bookingId) => apiClient.post(API_ENDPOINTS.booking.exit(bookingId)),
  createPaymentOrder: (bookingId, type = "BOOKING") =>
    apiClient.post(API_ENDPOINTS.booking.createPaymentOrder, { bookingId, type }),
  verifyPayment: (paymentData) => apiClient.post(API_ENDPOINTS.booking.verifyPayment, paymentData),
};

export const adminService = {
  getDashboardSummary: () => apiClient.get(API_ENDPOINTS.admin.dashboardSummary),
  getVehicleStats: (startDate, endDate) =>
    apiClient.get(API_ENDPOINTS.admin.vehicleStats, { params: { startDate, endDate } }),
  getRevenueStats: (days) => apiClient.get(API_ENDPOINTS.admin.revenueStats, { params: { days } }),
  getBookingTrends: (days) => apiClient.get(API_ENDPOINTS.admin.bookingTrends, { params: { days } }),
  getFineStats: (startDate, endDate) =>
    apiClient.get(API_ENDPOINTS.admin.fineStats, { params: { startDate, endDate } }),
  getParkingPerformance: () => apiClient.get(API_ENDPOINTS.admin.parkingPerformance),
  getHourlyTrends: () => apiClient.get(API_ENDPOINTS.admin.hourlyTrends),
  getMonthlyVehicles: (params = {}) => apiClient.get(API_ENDPOINTS.admin.monthlyVehicles, { params }),
  createMonthlyVehicle: (data) => apiClient.post(API_ENDPOINTS.admin.monthlyVehicles, data),
  updateMonthlyVehicle: (cardId, data) =>
    apiClient.patch(`${API_ENDPOINTS.admin.monthlyVehicles}/${cardId}`, data),
  getVisitorVehicles: (params = {}) => apiClient.get(API_ENDPOINTS.admin.visitorVehicles, { params }),
  getOperations: () => apiClient.get(API_ENDPOINTS.admin.operations),
  getAllFeedback: () => apiClient.get(API_ENDPOINTS.feedback.all),
  updateFeedbackStatus: (id, status) => apiClient.put(API_ENDPOINTS.feedback.update(id), { status }),
  // Card Management
  getCards: (params = {}) => apiClient.get('/admin/cards', { params }),
  createCard: (data) => apiClient.post('/admin/cards', data),
  updateCard: (id, data) => apiClient.patch(`/admin/cards/${id}`, data),
  deleteCard: (id) => apiClient.delete(`/admin/cards/${id}`),
  // User Management
  getUsers: () => apiClient.get('/admin/users'),
  createUser: (data) => apiClient.post('/admin/users', data),
  updateUser: (id, data) => apiClient.put(`/admin/users/${id}`, data),
  deleteUser: (id) => apiClient.delete(`/admin/users/${id}`),
  // Booking Management
  getBookings: (params = {}) => apiClient.get('/admin/bookings', { params }),
  updateBooking: (id, data) => apiClient.patch(`/admin/bookings/${id}`, data),
  deleteBooking: (id) => apiClient.delete(`/admin/bookings/${id}`),
};

export const deviceService = {
  getDevices: (params = {}) => apiClient.get(API_ENDPOINTS.device.list, { params }),
  createDevice: (data) => apiClient.post(API_ENDPOINTS.device.list, data),
  updateDevice: (deviceId, data) => apiClient.put(`${API_ENDPOINTS.device.list}/${deviceId}`, data),
  sendCommand: (deviceId, command, payload = {}) =>
    apiClient.post(API_ENDPOINTS.device.command(deviceId), { command, payload }),
};

export const feedbackService = {
  submitFeedback: (data) => apiClient.post(API_ENDPOINTS.feedback.submit, data),
  updateFeedbackStatus: (id, status) => apiClient.put(API_ENDPOINTS.feedback.update(id), { status }),
};

export const staffService = {
  getDashboardSummary: () => apiClient.get(API_ENDPOINTS.staff.dashboardSummary),
  verifyParking: (data) => apiClient.post(API_ENDPOINTS.staff.verifyParking, data),
  markUnparked: (bookingId) => apiClient.post(API_ENDPOINTS.staff.markUnparked(bookingId)),
  getPendingEntries: (parkingId, page, limit) =>
    apiClient.get(API_ENDPOINTS.staff.pendingEntries, { params: { parkingId, page, limit } }),
  getParkedVehicles: (parkingId, page, limit) =>
    apiClient.get(API_ENDPOINTS.staff.parkedVehicles, { params: { parkingId, page, limit } }),
  getBookingDetails: (bookingId) => apiClient.get(API_ENDPOINTS.staff.bookingDetails(bookingId)),
  createVehicleEntry: (data) => apiClient.post(API_ENDPOINTS.staff.vehicleEntry, data),
  completeVehicleExit: (bookingId) => apiClient.post(API_ENDPOINTS.staff.vehicleExit(bookingId)),
  getPendingVehicleEntries: (parkingId, page, limit) =>
    apiClient.get(API_ENDPOINTS.staff.pendingVehicleEntries, { params: { parkingId, page, limit } }),
  getVehiclesInside: (parkingId, page, limit) =>
    apiClient.get(API_ENDPOINTS.staff.vehiclesInside, { params: { parkingId, page, limit } }),
  getParkingEntryDetails: (bookingId) => apiClient.get(API_ENDPOINTS.staff.parkingEntry(bookingId)),
  getHikvisionMonitor: (parkingId, limit = 12) =>
    apiClient.get(API_ENDPOINTS.hikvision.monitor, { params: { parkingId, limit } }),
  getHikvisionEvents: (parkingId, limit = 12) =>
    apiClient.get(API_ENDPOINTS.hikvision.events, { params: { parkingId, limit } }),
  getHikvisionCameraContext: (deviceId, parkingId = "") =>
    apiClient.get(API_ENDPOINTS.hikvision.cameraContext(deviceId), { params: { parkingId } }),
  recordHikvisionEvent: (data) => apiClient.post(API_ENDPOINTS.hikvision.events, data),
  triggerHikvisionBarrier: (deviceId, data = {}) =>
    apiClient.post(API_ENDPOINTS.hikvision.openBarrier(deviceId), data),
};
