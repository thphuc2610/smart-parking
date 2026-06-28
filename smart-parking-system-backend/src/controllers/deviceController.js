const Device = require('../models/Device');
const ParkingLot = require('../models/ParkingLot');
const logger = require('../utils/logger');
const { simulateDeviceCommand } = require('../services/devices/deviceCommandService');
const { getStreamStatus } = require('../services/hikvision/cameraStreamService');

exports.createDevice = async (req, res) => {
  try {
    const {
      name,
      code,
      type,
      parkingId,
      locationLabel,
      status,
      ipAddress,
      metadata,
    } = req.body;

    if (!name || !code || !type || !parkingId) {
      return res.status(400).json({
        success: false,
        message: 'Name, code, type and parkingId are required',
      });
    }

    const parking = await ParkingLot.findById(parkingId);
    if (!parking) {
      return res.status(404).json({
        success: false,
        message: 'Parking lot not found',
      });
    }

    const device = await Device.create({
      name,
      code,
      type,
      parkingId,
      locationLabel,
      status: status || 'offline',
      ipAddress,
      metadata,
      lastSeenAt: status === 'online' ? new Date() : null,
    });

    logger.device('Device created', {
      deviceId: device._id,
      code: device.code,
      type: device.type,
      parkingId,
      actorId: req.user.userId,
    });

    return res.status(201).json({
      success: true,
      message: 'Device created successfully',
      data: device,
    });
  } catch (error) {
    console.error('Create device error:', error);
    logger.error('Create device error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getDevices = async (req, res) => {
  try {
    const { parkingId, type, status } = req.query;
    const query = { isActive: true };

    if (parkingId) query.parkingId = parkingId;
    if (type) query.type = type;
    if (status) query.status = status;

    const devices = await Device.find(query)
      .populate('parkingId', 'name address')
      .sort({ type: 1, name: 1 });

    return res.status(200).json({
      success: true,
      count: devices.length,
      data: devices,
    });
  } catch (error) {
    console.error('Get devices error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.updateDevice = async (req, res) => {
  try {
    const device = await Device.findById(req.params.deviceId);

    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found',
      });
    }

    const allowedFields = [
      'name',
      'locationLabel',
      'status',
      'ipAddress',
      'metadata',
      'isActive',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        device[field] = req.body[field];
      }
    }

    if (req.body.status === 'online') {
      device.lastSeenAt = new Date();
    }

    await device.save();

    logger.device('Device updated', {
      deviceId: device._id,
      code: device.code,
      type: device.type,
      actorId: req.user.userId,
      status: device.status,
    });

    return res.status(200).json({
      success: true,
      message: 'Device updated successfully',
      data: device,
    });
  } catch (error) {
    console.error('Update device error:', error);
    logger.error('Update device error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.sendDeviceCommand = async (req, res) => {
  try {
    const { command, payload = {} } = req.body;
    const device = await Device.findById(req.params.deviceId);

    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found',
      });
    }

    if (!command) {
      return res.status(400).json({
        success: false,
        message: 'Command is required',
      });
    }

    const result = await simulateDeviceCommand({
      device,
      command,
      payload,
      actorId: req.user.userId,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    console.error('Device command error:', error);
    logger.error('Device command error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

/**
 * GET /devices/stream-status
 * Returns real-time stream info for all camera devices currently streaming.
 */
exports.getDeviceStreamStatus = async (req, res) => {
  try {
    const streamStatus = getStreamStatus();
    const deviceIds = Object.keys(streamStatus);

    const devices = deviceIds.length > 0
      ? await Device.find({ _id: { $in: deviceIds } }).select('name code type ipAddress status lastSeenAt')
      : [];

    const enriched = devices.map(d => ({
      deviceId: d._id,
      name: d.name,
      code: d.code,
      type: d.type,
      ipAddress: d.ipAddress,
      dbStatus: d.status,
      lastSeenAt: d.lastSeenAt,
      ...streamStatus[d._id.toString()],
    }));

    return res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    console.error('Get stream status error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.reportDeviceSignalLoss = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const device = await Device.findById(deviceId);
    if (device && (device.status === 'online' || device.status === 'offline')) {
      console.log(`[Staff Alert] Signal loss for device: ${device.name}`);
      await Device.findByIdAndUpdate(deviceId, { status: 'error' });
    }
    return res.status(200).json({ success: true, message: 'Signal loss reported' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
