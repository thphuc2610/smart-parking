const express = require('express');
const router = express.Router();
const hikvisionController = require('../controllers/hikvisionController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/events/webhook', hikvisionController.ingestWebhookEvent);

router.use(authMiddleware(['staff', 'admin']));

router.get('/monitor', hikvisionController.getMonitorSummary);
router.get('/events', hikvisionController.listEvents);
router.post('/events', hikvisionController.ingestEvent);
router.post('/events/test', hikvisionController.ingestEvent);
router.get('/event-stream/status', hikvisionController.getEventStreamStatus);
router.post('/event-stream/start', hikvisionController.startEventStreams);
router.post('/event-stream/stop', hikvisionController.stopEventStreams);
router.get('/devices/:deviceId/camera-context', hikvisionController.getDeviceCameraContext);
router.post('/devices/:deviceId/open-barrier', hikvisionController.triggerBarrierOpen);
router.post('/devices/:deviceId/stream/start', hikvisionController.startStream);

module.exports = router;
