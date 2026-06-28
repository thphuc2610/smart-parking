const {
  buildMonitorSummary,
  persistEvent,
  resolveDeviceCameraContext,
  triggerBarrierOpen,
} = require('../services/hikvision/hikvisionService');
const { startCameraStream } = require('../services/hikvision/cameraStreamService');
const logger = require('../utils/logger');

exports.getMonitorSummary = async (req, res) => {
  try {
    const { parkingId, limit } = req.query;
    const data = await buildMonitorSummary({ parkingId, limit });

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Get Hikvision monitor error:', error);
    logger.error('Get Hikvision monitor error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.listEvents = async (req, res) => {
  try {
    const { parkingId, limit } = req.query;
    const data = await buildMonitorSummary({ parkingId, limit });

    return res.status(200).json({
      success: true,
      count: data.events.length,
      data: data.events,
    });
  } catch (error) {
    console.error('List Hikvision events error:', error);
    logger.error('List Hikvision events error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.ingestEvent = async (req, res) => {
  try {
    const result = await persistEvent(req.body, req.user?.userId || null);

    return res.status(201).json({
      success: true,
      message: 'Hikvision event recorded successfully',
      data: result,
    });
  } catch (error) {
    console.error('Ingest Hikvision event error:', error);
    logger.error('Ingest Hikvision event error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.triggerBarrierOpen = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const result = await triggerBarrierOpen({
      deviceId,
      actorId: req.user?.userId || null,
      parkingId: req.body.parkingId,
      reason: req.body.reason,
      payload: req.body.payload || req.body,
    });

    if (!result.success) {
      return res.status(result.status || 400).json({
        success: false,
        message: result.message,
        data: result.data || null,
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    console.error('Trigger barrier error:', error);
    logger.error('Trigger barrier error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getDeviceCameraContext = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { parkingId } = req.query;
    const result = await resolveDeviceCameraContext({ deviceId, parkingId });

    if (!result.success) {
      return res.status(result.status || 400).json({
        success: false,
        message: result.message,
        data: result.data || null,
      });
    }

    return res.status(200).json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error('Get Hikvision device camera context error:', error);
    logger.error('Get Hikvision device camera context error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.startStream = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const result = await startCameraStream(deviceId);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Start stream error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to start stream'
    });
  }
};

