const {
  buildMonitorSummary,
  persistEvent,
  resolveDeviceCameraContext,
  triggerBarrierOpen,
} = require('../services/hikvision/hikvisionService');
const { startCameraStream } = require('../services/hikvision/cameraStreamService');
const hikvisionEventStream = require('../services/hikvision/hikvisionEventStreamService');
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
    const payload = typeof req.body === 'string'
      ? {
          rawPayload: req.body,
          deviceId: req.query.deviceId,
          parkingId: req.query.parkingId,
          direction: req.query.direction,
        }
      : req.body;
    const result = await persistEvent(payload, req.user?.userId || null);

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

exports.ingestWebhookEvent = async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'] || req.query.apiKey;
    if (apiKey !== process.env.AI_API_KEY && apiKey !== 'smart-parking-ai-secret-key') {
      return res.status(401).json({ success: false, message: 'Invalid API key' });
    }

    const payload = typeof req.body === 'string'
      ? {
          rawPayload: req.body,
          deviceId: req.query.deviceId,
          parkingId: req.query.parkingId,
          direction: req.query.direction,
        }
      : req.body;
    const result = await persistEvent(payload, null);
    return res.status(201).json({ success: true, data: result });
  } catch (error) {
    logger.error('Hikvision webhook ingest error', { error });
    return res.status(500).json({ success: false, message: error.message });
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

exports.getEventStreamStatus = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: hikvisionEventStream.getStatus(),
  });
};

exports.startEventStreams = async (req, res) => {
  try {
    await hikvisionEventStream.startAll();
    return res.status(200).json({ success: true, data: hikvisionEventStream.getStatus() });
  } catch (error) {
    logger.error('Start Hikvision event streams error', { error });
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.stopEventStreams = async (req, res) => {
  hikvisionEventStream.stopAll();
  return res.status(200).json({ success: true, data: [] });
};
