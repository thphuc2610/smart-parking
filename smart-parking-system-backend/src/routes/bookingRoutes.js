const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  validateBookingIdParam,
  validateCreateBooking,
  validateNearestParkingQuery,
  validateParkingSlotsParams,
  validateParkingSlotsQuery,
  validateUserBookingsQuery,
} = require('../validators/bookingValidators');

// All booking routes require authentication
router.use(authMiddleware());

// Get nearest parking
router.get('/nearest-parking', validateNearestParkingQuery, bookingController.getNearestParking);

// Get parking slots
router.get('/parking/:parkingId/slots', validateParkingSlotsParams, validateParkingSlotsQuery, bookingController.getParkingSlots);

// Create booking
router.post('/create', validateCreateBooking, bookingController.createBooking);

// QR Payment
router.post('/:bookingId/pay-qr', validateBookingIdParam, bookingController.paymentQR);

// Get user bookings
router.get('/my-bookings', validateUserBookingsQuery, bookingController.getUserBookings);

// Cancel booking
router.post('/:bookingId/cancel', validateBookingIdParam, bookingController.cancelBooking);

// Check overstay
router.get('/:bookingId/check-overstay', validateBookingIdParam, bookingController.checkOverstay);

// Exit parking
router.post('/:bookingId/exit', validateBookingIdParam, bookingController.processExit);

module.exports = router;
