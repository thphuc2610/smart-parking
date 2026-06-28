const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const machineAuth = require('../middleware/machineAuthMiddleware');

/**
 * Route dành cho việc tiếp nhận dữ liệu từ các Worker AI bên ngoài
 * Bảo mật bằng X-API-KEY
 */
router.post('/detect', machineAuth, aiController.ingestDetection);
router.get('/config/:deviceId', machineAuth, aiController.getDeviceConfig);

module.exports = router;
