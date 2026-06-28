const logger = require('../../utils/logger');
const { publish } = require('../mqttService');

const VALID_COMMANDS_BY_TYPE = {
  camera: ['capture', 'read_plate', 'health_check'],
  led: ['display_message', 'clear_message', 'health_check'],
  barrier: ['open', 'close', 'health_check'],
  sensor: ['read_status', 'calibrate', 'health_check'],
};

const validateDeviceCommand = (device, command) => {
  const allowedCommands = VALID_COMMANDS_BY_TYPE[device.type] || [];

  if (!allowedCommands.includes(command)) {
    return {
      valid: false,
      message: `Command "${command}" is not supported for ${device.type} device`,
      allowedCommands,
    };
  }

  return {
    valid: true,
    allowedCommands,
  };
};

const simulateDeviceCommand = async ({ device, command, payload = {}, actorId }) => {
  const validation = validateDeviceCommand(device, command);

  if (!validation.valid) {
    return {
      success: false,
      message: validation.message,
      allowedCommands: validation.allowedCommands,
    };
  }

  const now = new Date();
  device.lastSeenAt = now;
  device.status = device.status === 'offline' ? 'online' : device.status;
  device.metadata = {
    ...(device.metadata || {}),
    lastCommand: command,
    lastCommandPayload: payload,
    lastCommandAt: now,
    lastCommandBy: actorId,
  };

  await device.save();

  // 📡 Publish command to MQTT (EMQX/MQTTX)
  // Topic structure: smart_parking/device/[deviceCode]/command
  const topic = `device/${device.code}/command`;
  publish(topic, {
    command,
    payload,
    timestamp: now,
    actorId,
  });

  logger.device('Device command sent via MQTT', {
    deviceId: device._id,
    code: device.code,
    type: device.type,
    command,
    payload,
    actorId,
  });

  return {
    success: true,
    message: 'Device command sent successfully via MQTT',
    data: {
      device,
      command,
      payload,
    },
  };
};

module.exports = {
  VALID_COMMANDS_BY_TYPE,
  validateDeviceCommand,
  simulateDeviceCommand,
};
