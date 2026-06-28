export const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export const APP_ROUTES = {
  adminDashboard: "/admin/dashboard",
  login: "/login",
  root: "/",
  staffDashboard: "/staff/dashboard",
  wildcard: "*",
};

export const STORAGE_KEYS = {
  pendingShiftHandover: "pending_shift_handover",
  token: "token",
  user: "user",
};

export const API_ENDPOINTS = {
  auth: {
    register: "/auth/register",
    verifyOtp: "/auth/verify-otp",
    resendOtp: "/auth/resend-otp",
    login: "/auth/login",
    verifyLoginOtp: "/auth/login-verify",
    me: "/auth/me",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    googleLogin: "/auth/google",
  },
  parking: {
    all: "/parking/all",
    nearby: "/parking/nearby",
    details: (parkingId) => `/parking/${parkingId}/details`,
    stats: (parkingId) => `/parking/${parkingId}/stats`,
    slotsByType: (parkingId) => `/parking/${parkingId}/slots-by-type`,
    create: "/parking/create",
    update: (parkingId) => `/parking/${parkingId}/update`,
    updateSlotStatus: (parkingId, slotId) =>
      `/parking/${parkingId}/slots/${slotId}/status`,
  },
  booking: {
    nearestParking: "/bookings/nearest-parking",
    parkingSlots: (parkingId) => `/bookings/parking/${parkingId}/slots`,
    create: "/bookings/create",
    paymentQR: (bookingId) => `/bookings/${bookingId}/pay-qr`,
    myBookings: "/bookings/my-bookings",
    cancel: (bookingId) => `/bookings/${bookingId}/cancel`,
    checkOverstay: (bookingId) => `/bookings/${bookingId}/check-overstay`,
    exit: (bookingId) => `/bookings/${bookingId}/exit`,
    createPaymentOrder: "/payments/create-order",
    verifyPayment: "/payments/verify",
  },
  staff: {
    dashboardSummary: "/staff/dashboard-summary",
    verifyParking: "/staff/verify-parking",
    markUnparked: (bookingId) => `/staff/mark-unparked/${bookingId}`,
    pendingEntries: "/staff/pending-entries",
    parkedVehicles: "/staff/parked-vehicles",
    bookingDetails: (bookingId) => `/staff/booking/${bookingId}`,
    vehicleEntry: "/staff/vehicle-entry",
    vehicleExit: (bookingId) => `/staff/vehicle-exit/${bookingId}`,
    pendingVehicleEntries: "/staff/pending-vehicle-entries",
    vehiclesInside: "/staff/vehicles-inside",
    parkingEntry: (bookingId) => `/staff/parking-entry/${bookingId}`,
  },
  admin: {
    dashboardSummary: "/admin/dashboard-summary",
    vehicleStats: "/admin/vehicle-stats",
    revenueStats: "/admin/revenue-stats",
    bookingTrends: "/admin/booking-trends",
    fineStats: "/admin/fine-stats",
    parkingPerformance: "/admin/parking-performance",
    hourlyTrends: "/admin/hourly-trends",
    monthlyVehicles: "/admin/monthly-vehicles",
    visitorVehicles: "/admin/visitor-vehicles",
    operations: "/admin/operations",
  },
  device: {
    list: "/devices",
    create: "/devices",
    update: (deviceId) => `/devices/${deviceId}`,
    command: (deviceId) => `/devices/${deviceId}/command`,
  },
  feedback: {
    all: "/feedbacks/all",
    submit: "/feedbacks",
    update: (id) => `/feedbacks/${id}`,
  },
  hikvision: {
    monitor: "/hikvision/monitor",
    events: "/hikvision/events",
    testEvent: "/hikvision/events/test",
    cameraContext: (deviceId) => `/hikvision/devices/${deviceId}/camera-context`,
    openBarrier: (deviceId) => `/hikvision/devices/${deviceId}/open-barrier`,
    startStream: (deviceId) => `/hikvision/devices/${deviceId}/stream/start`,
    snapshot: (deviceId) => `/hikvision/devices/${deviceId}/snapshot`,
  },
};

export const DEVICE_COMMANDS = {
  openBarrier: "open",
  closeBarrier: "close",
  healthCheck: "health_check",
  readPlate: "read_plate",
};
