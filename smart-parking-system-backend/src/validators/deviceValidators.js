const { validateBody, validateParams, validateQuery } = require('./common');

const DEVICE_TYPES = ['camera', 'led', 'barrier', 'sensor'];
const DEVICE_STATUSES = ['online', 'offline', 'maintenance'];

exports.validateDeviceIdParam = validateParams([
  { field: 'deviceId', label: 'Device id', required: true, type: 'objectId' },
]);

exports.validateGetDevicesQuery = validateQuery([
  { field: 'parkingId', label: 'Parking id', type: 'objectId' },
  { field: 'type', label: 'Device type', type: 'string', enum: DEVICE_TYPES },
  { field: 'status', label: 'Device status', type: 'string', enum: DEVICE_STATUSES },
]);

exports.validateCreateDevice = validateBody([
  { field: 'name', label: 'Device name', required: true, type: 'string', minLength: 2, maxLength: 120 },
  { field: 'code', label: 'Device code', required: true, type: 'string', minLength: 2, maxLength: 80 },
  { field: 'type', label: 'Device type', required: true, type: 'string', enum: DEVICE_TYPES },
  { field: 'parkingId', label: 'Parking id', required: true, type: 'objectId' },
  { field: 'locationLabel', label: 'Location label', type: 'string', maxLength: 120 },
  { field: 'status', label: 'Device status', type: 'string', enum: DEVICE_STATUSES },
  { field: 'ipAddress', label: 'IP address', type: 'string', maxLength: 80 },
  { field: 'metadata', label: 'Metadata', type: 'object' },
]);

exports.validateUpdateDevice = validateBody([
  { field: 'name', label: 'Device name', type: 'string', minLength: 2, maxLength: 120 },
  { field: 'locationLabel', label: 'Location label', type: 'string', maxLength: 120 },
  { field: 'status', label: 'Device status', type: 'string', enum: DEVICE_STATUSES },
  { field: 'ipAddress', label: 'IP address', type: 'string', maxLength: 80 },
  { field: 'metadata', label: 'Metadata', type: 'object' },
  { field: 'isActive', label: 'Active status', type: 'boolean' },
]);

exports.validateDeviceCommand = validateBody([
  { field: 'command', label: 'Command', required: true, type: 'string', minLength: 2, maxLength: 80 },
  { field: 'payload', label: 'Payload', type: 'object' },
]);
