const express = require('express');
const router = express.Router();
const parkingController = require('../controllers/parkingController');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  validateCreateParking,
  validateIdParam,
  validateNearbyParkingQuery,
  validateParkingIdParam,
  validateSlotIdParam,
  validateSlotsByTypeQuery,
  validateUpdateSlotStatus,
  validateUpdateParking,
} = require('../validators/parkingValidators');

// Public routes
router.get('/all', parkingController.getAllParking);
router.get('/nearby', validateNearbyParkingQuery, parkingController.getNearbyParking);
router.get('/:parkingId/details', validateParkingIdParam, parkingController.getParkingDetails);
router.get('/:parkingId/stats', validateParkingIdParam, parkingController.getParkingStats);
router.get('/:id/slots-by-type', validateIdParam, validateSlotsByTypeQuery, parkingController.getSlotsByType);
router.get('/:id/slots', validateIdParam, parkingController.getSlotsByParking);

// Admin routes
router.post('/create', authMiddleware(['admin']), validateCreateParking, parkingController.createParking);
router.put('/:parkingId/update', authMiddleware(['admin']), validateParkingIdParam, validateUpdateParking, parkingController.updateParking);
router.patch(
  '/:id/slots/:slotId/status',
  authMiddleware(['admin', 'staff']),
  validateSlotIdParam,
  validateUpdateSlotStatus,
  parkingController.updateSlotStatus,
);

module.exports = router;
