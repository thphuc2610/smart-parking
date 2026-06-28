const { validateBody, validateParams, validateQuery } = require('./common');

// Validate du lieu khi nhan vien xac nhan xe vao bai tu booking/QR.
const validateVehicleEntryFromBooking = validateBody([
  { field: 'bookingId', label: 'Booking id or code', required: true, type: 'string', minLength: 2, maxLength: 80 },
  { field: 'slotId', label: 'Slot id', required: true, type: 'objectId' },
]);

// Validate id dung de tim booking hoac phien gui xe khi xe ra / xem chi tiet.
const validateBookingOrSessionParam = validateParams([
  { field: 'bookingId', label: 'Booking id or session id', required: true, type: 'string', minLength: 2, maxLength: 80 },
]);

// Validate bo loc danh sach van hanh cua nhan vien.
const validateStaffOperationListQuery = validateQuery([
  { field: 'parkingId', label: 'Parking id', type: 'objectId' },
  { field: 'page', label: 'Page', type: 'integer', min: 1 },
  { field: 'limit', label: 'Limit', type: 'integer', min: 1, max: 100 },
]);

exports.validateVehicleEntryFromBooking = validateVehicleEntryFromBooking;
exports.validateBookingOrSessionParam = validateBookingOrSessionParam;
exports.validateStaffOperationListQuery = validateStaffOperationListQuery;

// Alias cu de cac route/API hien tai khong bi gay trong qua trinh doi ten.
exports.validateVerifyParking = validateVehicleEntryFromBooking;
exports.validateBookingLookupParam = validateBookingOrSessionParam;
exports.validateStaffListQuery = validateStaffOperationListQuery;
