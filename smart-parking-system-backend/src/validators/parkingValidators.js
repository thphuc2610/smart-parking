const { isPlainObject, validateBody, validateParams, validateQuery } = require('./common');

const VEHICLE_TYPES = ['twoWheeler', 'threeWheeler', 'bicycle', 'fourWheeler', 'heavyVehicle'];
const DISPLAY_SLOT_TYPES = ['car', 'motorbike', 'bicycle', ...VEHICLE_TYPES];
const SLOT_STATUSES = ['available', 'occupied', 'reserved', 'maintenance'];

const validateVehicleNumberMap = (fieldLabel) => (value) => {
  if (!isPlainObject(value)) return `${fieldLabel} must be an object`;

  const errors = [];
  for (const [key, amount] of Object.entries(value)) {
    if (!VEHICLE_TYPES.includes(key)) {
      errors.push(`${fieldLabel}.${key} is not a supported vehicle type`);
      continue;
    }

    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed < 0) {
      errors.push(`${fieldLabel}.${key} must be a non-negative number`);
    }
  }

  return errors;
};

const createParkingRules = [
  { field: 'name', label: 'Parking name', required: true, type: 'string', minLength: 2, maxLength: 120 },
  { field: 'address', label: 'Address', required: true, type: 'string', minLength: 2, maxLength: 250 },
  { field: 'city', label: 'City', required: true, type: 'string', minLength: 2, maxLength: 80 },
  { field: 'latitude', label: 'Latitude', required: true, type: 'number', min: -90, max: 90 },
  { field: 'longitude', label: 'Longitude', required: true, type: 'number', min: -180, max: 180 },
  { field: 'totalSlots', label: 'Total slots', required: true, type: 'integer', min: 1 },
  { field: 'hourlyRate', label: 'Hourly rate', type: 'number', min: 0 },
  { field: 'maxHours', label: 'Max hours', type: 'integer', min: 1 },
  { field: 'overStayFinePerHour', label: 'Overstay fine per hour', type: 'number', min: 0 },
  { field: 'ratesByType', label: 'Rates by type', type: 'object', custom: validateVehicleNumberMap('ratesByType') },
  { field: 'slotsByType', label: 'Slots by type', type: 'object', custom: validateVehicleNumberMap('slotsByType') },
];

exports.validateCreateParking = validateBody(createParkingRules);

exports.validateUpdateParking = validateBody([
  { field: 'name', label: 'Parking name', type: 'string', minLength: 2, maxLength: 120 },
  { field: 'address', label: 'Address', type: 'string', minLength: 2, maxLength: 250 },
  { field: 'city', label: 'City', type: 'string', minLength: 2, maxLength: 80 },
  { field: 'hourlyRate', label: 'Hourly rate', type: 'number', min: 0 },
  { field: 'maxHours', label: 'Max hours', type: 'integer', min: 1 },
  { field: 'overStayFinePerHour', label: 'Overstay fine per hour', type: 'number', min: 0 },
  { field: 'isActive', label: 'Active status', type: 'boolean' },
  { field: 'ratesByType', label: 'Rates by type', type: 'object', custom: validateVehicleNumberMap('ratesByType') },
]);

exports.validateParkingIdParam = validateParams([
  { field: 'parkingId', label: 'Parking id', required: true, type: 'objectId' },
]);

exports.validateIdParam = validateParams([
  { field: 'id', label: 'Parking id', required: true, type: 'objectId' },
]);

exports.validateSlotsByTypeQuery = validateQuery([
  { field: 'slotType', label: 'Slot type', type: 'string', enum: DISPLAY_SLOT_TYPES },
  { field: 'status', label: 'Slot status', type: 'string', enum: SLOT_STATUSES },
]);

exports.validateSlotIdParam = validateParams([
  { field: 'id', label: 'Parking id', required: true, type: 'objectId' },
  { field: 'slotId', label: 'Slot id', required: true, type: 'objectId' },
]);

exports.validateUpdateSlotStatus = validateBody([
  { field: 'status', label: 'Slot status', required: true, type: 'string', enum: SLOT_STATUSES },
  { field: 'reason', label: 'Status reason', type: 'string', maxLength: 250 },
]);

exports.validateNearbyParkingQuery = (req, res, next) => {
  const latitude = req.query.latitude ?? req.query.lat;
  const longitude = req.query.longitude ?? req.query.lon;
  const radius = req.query.radius;
  const errors = [];

  const parsedLatitude = Number(latitude);
  const parsedLongitude = Number(longitude);
  const parsedRadius = radius === undefined ? undefined : Number(radius);

  if (!Number.isFinite(parsedLatitude) || parsedLatitude < -90 || parsedLatitude > 90) {
    errors.push('Latitude must be a valid number from -90 to 90');
  }

  if (!Number.isFinite(parsedLongitude) || parsedLongitude < -180 || parsedLongitude > 180) {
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
