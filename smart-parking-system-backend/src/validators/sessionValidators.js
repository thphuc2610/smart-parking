const { validateParams, validateQuery } = require('./common');

exports.validateSessionIdParam = validateParams([
  { field: 'sessionId', label: 'Session id', required: true, type: 'objectId' },
]);

exports.validateActiveSessionsQuery = validateQuery([
  { field: 'parkingId', label: 'Parking id', type: 'objectId' },
  { field: 'vehicleType', label: 'Vehicle type', type: 'string', enum: ['twoWheeler', 'threeWheeler', 'bicycle', 'fourWheeler', 'heavyVehicle'] },
  { field: 'page', label: 'Page', type: 'integer', min: 1 },
  { field: 'limit', label: 'Limit', type: 'integer', min: 1, max: 100 },
]);
