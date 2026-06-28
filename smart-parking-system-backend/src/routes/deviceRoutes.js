const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  validateCreateDevice,
  validateDeviceCommand,
  validateDeviceIdParam,
  validateGetDevicesQuery,
  validateUpdateDevice,
} = require('../validators/deviceValidators');

router.use(authMiddleware(['staff', 'admin']));

router.get('/stream-status', deviceController.getDeviceStreamStatus);
router.get('/', validateGetDevicesQuery, deviceController.getDevices);
router.post('/:deviceId/command', validateDeviceIdParam, validateDeviceCommand, deviceController.sendDeviceCommand);
router.post('/:deviceId/signal-loss', validateDeviceIdParam, deviceController.reportDeviceSignalLoss);

router.post('/', authMiddleware(['admin']), validateCreateDevice, deviceController.createDevice);
router.put('/:deviceId', authMiddleware(['admin']), validateDeviceIdParam, validateUpdateDevice, deviceController.updateDevice);

module.exports = router;
