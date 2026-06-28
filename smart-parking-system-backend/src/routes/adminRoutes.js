const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware } = require('../middleware/authMiddleware');

// All admin routes require authentication and admin role
router.use(authMiddleware(['admin']));

// Dashboard summary
router.get('/dashboard-summary', adminController.getDashboardSummary);

// User management
router.get('/users', adminController.getUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Vehicle statistics
router.get('/vehicle-stats', adminController.getVehicleStats);

// Revenue statistics
router.get('/revenue-stats', adminController.getRevenueStats);

// Booking trends
router.get('/booking-trends', adminController.getBookingTrends);

// Fine statistics
router.get('/fine-stats', adminController.getFineStats);

// Parking performance
router.get('/parking-performance', adminController.getParkingPerformance);

// Hourly trends
router.get('/hourly-trends', adminController.getHourlyTrends);

// Monthly vehicle/access card management
router.get('/monthly-vehicles', adminController.getMonthlyVehicles);
router.post('/monthly-vehicles', adminController.createMonthlyVehicle);
router.patch('/monthly-vehicles/:cardId', adminController.updateMonthlyVehicle);

// Visitor vehicle and operation management
router.get('/visitor-vehicles', adminController.getVisitorVehicles);
router.get('/operations', adminController.getOperations);

// Card management
router.get('/cards', adminController.getCards);
router.post('/cards', adminController.createCard);
router.patch('/cards/:id', adminController.updateCard);
router.delete('/cards/:id', adminController.deleteCard);

// Booking management
router.get('/bookings', adminController.getBookings);
router.patch('/bookings/:id', adminController.updateBooking);
router.delete('/bookings/:id', adminController.deleteBooking);

module.exports = router;
// Audit logs
router.get('/logs', adminController.getAuditLogs);

module.exports = router;
