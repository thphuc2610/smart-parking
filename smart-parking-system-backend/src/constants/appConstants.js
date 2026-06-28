// Status Constants
const STATUS = {
  SUCCESS: 'success',
  FAIL: 'fail',
  ERROR: 'error',
};

const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PARKED: 'parked',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  OVERDUE: 'overdue',
};

const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

const SLOT_STATUS = {
  AVAILABLE: 'available',
  OCCUPIED: 'occupied',
  RESERVED: 'reserved',
  MAINTENANCE: 'maintenance',
};

const ROLE = {
  ADMIN: 'admin',
  STAFF: 'staff',
  USER: 'user',
};

// Error Messages
const ERROR_MESSAGES = {
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'You are not authorized to perform this action',
  SERVER_ERROR: 'An unexpected server error occurred',
  VALIDATION_ERROR: 'Input validation failed',
  BOOKING_EXPIRED: 'Booking time has expired',
  SLOT_UNAVAILABLE: 'Selected slot is no longer available',
};

// Success Messages
const SUCCESS_MESSAGES = {
  FETCHED: 'Data fetched successfully',
  CREATED: 'Resource created successfully',
  UPDATED: 'Resource updated successfully',
  DELETED: 'Resource deleted successfully',
};

module.exports = {
  STATUS,
  BOOKING_STATUS,
  PAYMENT_STATUS,
  SLOT_STATUS,
  ROLE,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};
