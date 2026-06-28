const { validateBody, validateParams, validateQuery } = require('./common');

const VEHICLE_TYPES = ['twoWheeler', 'threeWheeler', 'bicycle', 'fourWheeler', 'heavyVehicle'];
const BOOKING_STATUSES = ['pending', 'confirmed', 'parked', 'completed', 'cancelled', 'overdue'];

exports.validateCreateBooking = validateBody([
  { field: 'parkingId', label: 'Parking id', required: true, type: 'objectId' },
  { field: 'slotId', label: 'Slot id', required: true, type: 'objectId' },
  { field: 'vehicleType', label: 'Vehicle type', required: true, type: 'string', enum: VEHICLE_TYPES },
  { field: 'vehicleNumber', label: 'Vehicle number', required: true, type: 'string', minLength: 2, maxLength: 20 },
  { field: 'startTime', label: 'Start time', required: true, type: 'date' },
  { field: 'endTime', label: 'End time', required: true, type: 'date', afterField: 'startTime' },
]);

exports.validateBookingIdParam = validateParams([
  { field: 'bookingId', label: 'Booking id', required: true, type: 'objectId' },
]);

exports.validateParkingSlotsParams = validateParams([
  { field: 'parkingId', label: 'Parking id', required: true, type: 'objectId' },
]);

exports.validateParkingSlotsQuery = validateQuery([
  { field: 'vehicleType', label: 'Vehicle type', type: 'string', enum: VEHICLE_TYPES },
  { field: 'date', label: 'Date', type: 'date' },
]);

exports.validateUserBookingsQuery = validateQuery([
  { field: 'status', label: 'Booking status', type: 'string', enum: BOOKING_STATUSES },
  { field: 'page', label: 'Page', type: 'integer', min: 1 },
  { field: 'limit', label: 'Limit', type: 'integer', min: 1, max: 100 },
]);

exports.validateNearestParkingQuery = (req, res, next) => {
  const { lat, lon, radius } = req.query;
  const errors = [];
  const parsedLat = Number(lat);
  const parsedLon = Number(lon);
  const parsedRadius = radius === undefined ? undefined : Number(radius);

  if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
    errors.push('Latitude must be a valid number from -90 to 90');
  }

  if (!Number.isFinite(parsedLon) || parsedLon < -180 || parsedLon > 180) {
    errors.push('Longitude must be a valid number from -180 to 180');
  }

  if (radius !== undefined && (!Number.isFinite(parsedRadius) || parsedRadius <= 0)) {
    errors.push('Radius must be a positive number');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  return next();
};
