const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const adminController = require('../controllers/adminController');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  validateBookingOrSessionParam,
  validateStaffOperationListQuery,
  validateVehicleEntryFromBooking,
} = require('../validators/staffValidators');

// Tat ca API van hanh cua nhan vien deu can dang nhap bang role staff hoac admin.
router.use(authMiddleware(['staff', 'admin']));

// Xe vao: nhan vien xac nhan booking/QR hop le de tao phien gui xe that.
router.post(
  '/vehicle-entry',
  validateVehicleEntryFromBooking,
  staffController.createVehicleEntryFromBooking,
);

// Xe ra: nhan vien dong phien gui xe, tinh phi va giai phong slot.
router.post(
  '/vehicle-exit/:bookingId',
  validateBookingOrSessionParam,
  staffController.completeVehicleExit,
);

// Tong quan may giu xe: tra so xe vao, xe ra, trong bai, suc chua, doanh thu va thiet bi.
router.get(
  '/dashboard-summary',
  validateStaffOperationListQuery,
  staffController.getStaffDashboardSummary,
);

// Danh sach xe cho vao: cac booking da thanh toan nhung chua vao bai.
router.get(
  '/pending-vehicle-entries',
  validateStaffOperationListQuery,
  staffController.getPendingVehicleEntries,
);

// Danh sach xe trong bai: cac phien gui xe dang active hoac qua gio.
router.get(
  '/vehicles-inside',
  validateStaffOperationListQuery,
  staffController.getVehiclesInsideParking,
);

// Chi tiet mot luot xe/booking de nhan vien doi chieu thong tin.
router.get(
  '/parking-entry/:bookingId',
  validateBookingOrSessionParam,
  staffController.getParkingEntryDetails,
);

// Lịch sử xe ra vao bai cho chuc nang Tra cuu xe (giong Admin)
router.get(
  '/visitor-vehicles',
  validateStaffOperationListQuery,
  adminController.getVisitorVehicles,
);

// Lay danh sach nhan vien cho viec loc theo nhan vien truc
router.get(
  '/staff-users',
  staffController.getStaffUsers,
);

// Alias API cu: giu tuong thich voi frontend va cong cu test dang dung ten cu.
router.post('/verify-parking', validateVehicleEntryFromBooking, staffController.createVehicleEntryFromBooking);
router.post('/mark-unparked/:bookingId', validateBookingOrSessionParam, staffController.completeVehicleExit);
router.get('/dashboard', validateStaffOperationListQuery, staffController.getStaffDashboardSummary);
router.get('/pending-entries', validateStaffOperationListQuery, staffController.getPendingVehicleEntries);
router.get('/parked-vehicles', validateStaffOperationListQuery, staffController.getVehiclesInsideParking);
router.get('/booking/:bookingId', validateBookingOrSessionParam, staffController.getParkingEntryDetails);

module.exports = router;
