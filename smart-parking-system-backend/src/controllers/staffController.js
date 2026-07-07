const Booking = require('../models/Booking');
const Slot = require('../models/Slot');
const ParkingLot = require('../models/ParkingLot');
const ParkingSession = require('../models/ParkingSession');
const Device = require('../models/Device');
const User = require('../models/User');
const mongoose = require('mongoose');
const logger = require('../utils/logger');
const {
  notifyOverstay,
  notifyParkingEntry,
  notifyParkingExit,
} = require('../services/notifications/notificationService');

// Tim booking bang MongoDB _id hoac ma booking hien thi cho nguoi dung.
const findBookingByIdOrCode = async (bookingId) => {
  if (mongoose.Types.ObjectId.isValid(bookingId)) {
    return Booking.findById(bookingId);
  }

  return Booking.findOne({ bookingId });
};

const emptyVehicleStats = () => ({
  total: 0,
  fourWheeler: 0,
  twoWheeler: 0,
  bicycle: 0,
});

const getVehicleGroup = (vehicleType) => {
  const type = String(vehicleType || '').toLowerCase();
  if (['fourwheeler', 'heavyvehicle', 'car', 'truck', 'bus'].includes(type)) return 'fourWheeler';
  if (['twowheeler', 'motorcycle', 'motorbike', 'scooter'].includes(type)) return 'twoWheeler';
  if (type === 'bicycle' || type === 'bike') return 'bicycle';
  return 'fourWheeler';
};

// Gom so luong xe theo tong, oto, xe may va xe dap de hien thi o header.
const buildVehicleStats = (items) =>
  items.reduce((acc, item) => {
    const group = getVehicleGroup(item.vehicleType);

    acc.total += 1;
    acc[group] += 1;
    return acc;
  }, emptyVehicleStats());

const emptyCapacityByType = () => ({
  fourWheeler: 0,
  twoWheeler: 0,
  bicycle: 0,
});

// Suc chua hien thi tach rieng theo nhom tren man hinh Staff Web.
const buildCapacityByType = (slots) =>
  slots.reduce((acc, slot) => {
    const group = getVehicleGroup(slot.slotType);
    acc[group] += 1;

    return acc;
  }, emptyCapacityByType());

// Lay khoang thoi gian trong ngay hien tai de tinh xe vao/ra hom nay.
const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
};

const normalizePaymentMethod = (value) =>
  String(value || '')
    .trim()
    .toLowerCase();

const isNonCashPaymentMethod = (value) => {
  const method = normalizePaymentMethod(value);

  if (!method) return false;

  return [
    'qr',
    'card',
    'upi',
    'wallet',
    'bank',
    'transfer',
    'momo',
    'zalopay',
    'vnpay',
    'razorpay',
  ].some((keyword) => method.includes(keyword));
};

const getSessionRevenueAmount = (session) =>
  Number(session.totalAmount || 0) + Number(session.fineAmount || 0);

const buildRevenueBreakdown = (sessions) =>
  sessions.reduce(
    (acc, session) => {
      const amount = getSessionRevenueAmount(session);
      const bookingObject =
        session.bookingId && typeof session.bookingId === 'object'
          ? session.bookingId
          : null;
      const paymentMethod = session.paymentMethod || bookingObject?.paymentMethod;

      acc.revenue += amount;

      if (isNonCashPaymentMethod(paymentMethod)) {
        acc.nonCashRevenue += amount;
      } else {
        acc.cashRevenue += amount;
      }

      return acc;
    },
    {
      cashRevenue: 0,
      nonCashRevenue: 0,
      revenue: 0,
    }
  );

// Chuan hoa booking thanh dang du lieu Staff Web dang dung.
const buildBookingView = (booking) => {
  const bookingObject = booking.toObject ? booking.toObject() : booking;

  return {
    ...bookingObject,
    amount: bookingObject.bookingAmount,
    totalAmount: bookingObject.totalPaid || bookingObject.bookingAmount || 0,
    paymentMethod: bookingObject.paymentMethod || '',
    ticketType: bookingObject.bookingType || 'booking',
    sessionStatus: bookingObject.bookingStatus,
    plateCropUrl: bookingObject.plateCropUrl,
    snapshotUrl: bookingObject.snapshotUrl || bookingObject.entryImageUrl,
    entryImageUrl: bookingObject.entryImageUrl || bookingObject.snapshotUrl,
  };
};

// Chuan hoa phien gui xe thanh dang du lieu Staff Web dang dung.
const buildSessionView = (session) => {
  const sessionObject = session.toObject ? session.toObject() : session;
  const bookingObject = sessionObject.bookingId && typeof sessionObject.bookingId === 'object'
    ? sessionObject.bookingId
    : {};

  return {
    ...bookingObject,
    _id: sessionObject._id,
    sessionId: sessionObject._id,
    bookingId: bookingObject._id || sessionObject.bookingId,
    userId: sessionObject.userId || bookingObject.userId,
    parkingId: sessionObject.parkingId || bookingObject.parkingId,
    slotId: sessionObject.slotId || bookingObject.slotId,
    vehicleNumber: sessionObject.vehicleNumber || bookingObject.vehicleNumber,
    vehicleType: sessionObject.vehicleType || bookingObject.vehicleType,
    parkedAt: sessionObject.entryTime,
    startTime: sessionObject.entryTime,
    endTime: sessionObject.expectedExitTime || bookingObject.endTime,
    exitTime: sessionObject.exitTime,
    unparkedAt: sessionObject.exitTime,
    bookingStatus: sessionObject.status === 'active' ? 'parked' : sessionObject.status,
    sessionStatus: sessionObject.status,
    entryImageUrl: sessionObject.entryImageUrl,
    exitImageUrl: sessionObject.exitImageUrl,
    amount: sessionObject.totalAmount || bookingObject.bookingAmount || 0,
    totalAmount: sessionObject.totalAmount || bookingObject.totalPaid || bookingObject.bookingAmount || 0,
    fineAmount: sessionObject.fineAmount || bookingObject.fineAmount || 0,
    paymentMethod: sessionObject.paymentMethod || bookingObject.paymentMethod || '',
    paymentStatus: sessionObject.paymentStatus || bookingObject.paymentStatus,
    ticketType: sessionObject.entryMethod || bookingObject.bookingType || 'booking',
    plateCropUrl: sessionObject.plateCropUrl,
    snapshotUrl: sessionObject.snapshotUrl || sessionObject.entryImageUrl,
    entryImageUrl: sessionObject.entryImageUrl || sessionObject.snapshotUrl,
  };
};

// Chuc nang xe vao: xac nhan booking da thanh toan, tao phien gui xe va danh dau slot dang duoc su dung.
exports.createVehicleEntryFromBooking = async (req, res) => {
  try {
    const { bookingId, slotId } = req.body;
    const staffId = req.user.userId;

    const booking = await findBookingByIdOrCode(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    if (booking.paymentStatus !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment not completed',
      });
    }

    if (booking.slotId.toString() !== slotId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Slot mismatch',
      });
    }

    const now = new Date();

    if (now > new Date(booking.endTime)) {
      return res.status(400).json({
        success: false,
        message: 'Booking time has expired',
      });
    }

    const slot = await Slot.findById(slotId);
    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found',
      });
    }

    const originalDuration = booking.endTime - booking.startTime;
    booking.startTime = now;
    booking.endTime = new Date(now.getTime() + originalDuration);
    booking.isParked = true;
    booking.parkedAt = now;
    booking.bookingStatus = 'parked';
    booking.staffVerificationId = staffId;
    await booking.save();

    slot.status = 'occupied';
    slot.currentBookingId = booking._id;
    slot.lastOccupiedTime = now;
    await slot.save();

    let session = await ParkingSession.findOne({
      bookingId: booking._id,
      status: { $in: ['active', 'overstay'] },
    });

    if (!session) {
      session = await ParkingSession.create({
        parkingId: booking.parkingId,
        slotId: slot._id,
        bookingId: booking._id,
        userId: booking.userId,
        vehicleNumber: booking.vehicleNumber,
        vehicleType: booking.vehicleType,
        entryTime: now,
        expectedExitTime: booking.endTime,
        status: 'active',
        entryMethod: 'booking',
        entryVerifiedBy: staffId,
        totalAmount: booking.bookingAmount,
        paymentStatus: booking.paymentStatus,
      });
    }

    logger.info('Parking entry verified', {
      bookingId: booking._id,
      sessionId: session._id,
      parkingId: booking.parkingId,
      slotId: slot._id,
      staffId,
      vehicleNumber: booking.vehicleNumber,
    });

    await notifyParkingEntry({
      userId: booking.userId,
      bookingId: booking._id,
      sessionId: session._id,
      vehicleNumber: booking.vehicleNumber,
    });
    await session.save();

    session = await ParkingSession.findById(session._id)
      .populate('entryVerifiedBy', 'name fullName email')
      .populate('exitVerifiedBy', 'name fullName email');

    return res.status(200).json({
      success: true,
      message: 'Vehicle verified and entry granted',
      data: {
        bookingId: booking._id,
        vehicleNumber: booking.vehicleNumber,
        slotNumber: slot.slotNumber,
        parkedAt: booking.parkedAt,
        booking,
        session,
      },
    });
  } catch (error) {
    console.error('Create vehicle entry error:', error);
    logger.error('Create vehicle entry error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// Chuc nang xe ra: dong phien gui xe, tinh phi phat neu qua gio va giai phong slot.
exports.completeVehicleExit = async (req, res) => {
  try {
    const { bookingId: entryId } = req.params;

    let session = null;
    let booking = null;

    if (mongoose.Types.ObjectId.isValid(entryId)) {
      session = await ParkingSession.findOne({
        $or: [{ _id: entryId }, { bookingId: entryId }],
        status: { $in: ['active', 'overstay'] },
      });
    }

    if (session?.bookingId) {
      booking = await Booking.findById(session.bookingId);
    } else if (mongoose.Types.ObjectId.isValid(entryId)) {
      booking = await Booking.findById(entryId);
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking or parking session not found',
      });
    }

    if (!session) {
      session = await ParkingSession.findOne({
        bookingId: booking._id,
        status: { $in: ['active', 'overstay'] },
      });
    }

    const now = new Date();
    const endTime = new Date(session?.expectedExitTime || booking.endTime);
    let fineAmount = 0;

    if (now > endTime) {
      const parking = await ParkingLot.findById(booking.parkingId);
      const hoursOverstayed = Math.ceil((now - endTime) / (1000 * 60 * 60));
      fineAmount = hoursOverstayed * (parking?.overStayFinePerHour || 100);

      booking.fineAmount = fineAmount;
      booking.notes = `${booking.notes || ''} Overstay fine: ${fineAmount} for ${hoursOverstayed} hour(s).`;

      await notifyOverstay({
        userId: booking.userId,
        bookingId: booking._id,
        sessionId: session?._id,
        fineAmount,
      });
    }

    if (session) {
      session.exitTime = now;
      session.exitVerifiedBy = req.user.userId;
      session.fineAmount = fineAmount;
      session.status = 'completed';
      session.paymentStatus = fineAmount > 0 && !booking.finePaid ? 'pending' : 'completed';
      await session.save();
    }

    booking.unparkedAt = now;
    booking.bookingStatus = 'completed';
    booking.isParked = false;
    await booking.save();

    const slot = await Slot.findById(booking.slotId);
    if (slot) {
      slot.status = 'available';
      slot.currentBookingId = null;
      slot.lastOccupiedBy = booking.userId;
      await slot.save();
    }

    logger.info('Parking exit verified', {
      bookingId: booking._id,
      sessionId: session?._id,
      parkingId: booking.parkingId,
      slotId: booking.slotId,
      staffId: req.user.userId,
      vehicleNumber: booking.vehicleNumber,
      fineAmount,
    });

    await notifyParkingExit({
      userId: booking.userId,
      bookingId: booking._id,
      sessionId: session?._id,
      vehicleNumber: booking.vehicleNumber,
    });

    if (session) {
      session = await ParkingSession.findById(session._id)
        .populate('entryVerifiedBy', 'name fullName email')
        .populate('exitVerifiedBy', 'name fullName email');
    }

    return res.status(200).json({
      success: true,
      message: fineAmount > 0
        ? `Vehicle marked as unparked. Overstay fine calculated: ${fineAmount}`
        : 'Vehicle marked as unparked',
      data: {
        ...booking.toObject(),
        session,
        overstayFine: fineAmount,
      },
    });
  } catch (error) {
    console.error('Complete vehicle exit error:', error);
    logger.error('Complete vehicle exit error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// Chuc nang tong quan may giu xe: tinh xe vao, xe ra, xe trong bai, suc chua, doanh thu va thiet bi.
exports.getStaffDashboardSummary = async (req, res) => {
  try {
    const { parkingId } = req.query;
    const parkingScope = {};

    if (parkingId && mongoose.Types.ObjectId.isValid(parkingId)) {
      parkingScope.parkingId = parkingId;
    }

    const { start, end } = getTodayRange();

    const pendingQuery = {
      ...parkingScope,
      bookingStatus: 'confirmed',
      paymentStatus: 'completed',
      isParked: false,
    };

    const activeSessionQuery = {
      ...parkingScope,
      status: { $in: ['active', 'overstay'] },
    };

    const entryTodayQuery = {
      ...parkingScope,
      status: { $ne: 'cancelled' },
      entryTime: { $gte: start, $lt: end },
    };

    const exitTodayQuery = {
      ...parkingScope,
      status: 'completed',
      exitTime: { $gte: start, $lt: end },
    };

    const deviceQuery = {
      ...parkingScope,
      isActive: true,
    };

    const [
      pendingBookings,
      activeSessions,
      recentExits,
      entryTodaySessions,
      activeStatsSessions,
      exitTodaySessions,
      parkingLots,
      capacitySlots,
    ] = await Promise.all([
      Booking.find(pendingQuery)
        .populate('userId', 'name phone email')
        .populate('slotId', 'slotNumber slotType')
        .populate('parkingId', 'name address')
        .sort({ startTime: 1 })
        .limit(20),
      ParkingSession.find(activeSessionQuery)
        .populate('userId', 'name phone email')
        .populate('bookingId')
        .populate('slotId', 'slotNumber slotType')
        .populate('parkingId', 'name address')
        .sort({ entryTime: -1 })
        .limit(50),
      ParkingSession.find(exitTodayQuery)
        .populate('userId', 'name phone email')
        .populate('bookingId')
        .populate('slotId', 'slotNumber slotType')
        .populate('parkingId', 'name address')
        .sort({ exitTime: -1 })
        .limit(50),
      ParkingSession.find(entryTodayQuery).select('vehicleType'),
      ParkingSession.find(activeSessionQuery).select('vehicleType'),
      ParkingSession.find(exitTodayQuery)
        .populate('bookingId', 'paymentMethod')
        .select('vehicleType totalAmount fineAmount bookingId paymentMethod')
        .lean(),
      ParkingLot.find({ ...parkingScope, isActive: true }).select('totalSlots slotsByType'),
      Slot.find({ ...parkingScope, isActive: true }).select('slotType'),
    ]);

    const revenueBreakdown = buildRevenueBreakdown(exitTodaySessions);
    const capacity = parkingLots.reduce(
      (sum, parking) => sum + Number(parking.totalSlots || 0),
      0,
    );
    const capacityByType = buildCapacityByType(capacitySlots);

    return res.status(200).json({
      success: true,
      data: {
        pendingEntries: pendingBookings.map(buildBookingView),
        parkedVehicles: activeSessions.map(buildSessionView),
        recentExits: recentExits.map(buildSessionView),
        stats: {
          entry: buildVehicleStats(entryTodaySessions),
          exit: buildVehicleStats(exitTodaySessions),
          inside: buildVehicleStats(activeStatsSessions),
          capacity,
          capacityByType,
          revenue: revenueBreakdown.revenue,
          cashRevenue: revenueBreakdown.cashRevenue,
          nonCashRevenue: revenueBreakdown.nonCashRevenue,
        },
        generatedAt: new Date(),
      },
    });
  } catch (error) {
    console.error('Get staff dashboard summary error:', error);
    logger.error('Get staff dashboard summary error', { error });
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// Chuc nang danh sach xe cho vao: lay booking da thanh toan nhung chua vao bai.
exports.getPendingVehicleEntries = async (req, res) => {
  try {
    const { parkingId, page = 1, limit = 10 } = req.query;

    const query = {
      bookingStatus: 'confirmed',
      paymentStatus: 'completed',
      isParked: false,
    };

    if (parkingId && mongoose.Types.ObjectId.isValid(parkingId)) {
      query.parkingId = parkingId;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await Booking.find(query)
      .populate('userId', 'name phone email')
      .populate('slotId', 'slotNumber slotType')
      .populate('parkingId', 'name address')
      .sort({ startTime: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(query);

    return res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      data: bookings,
    });
  } catch (error) {
    console.error('Get pending entries error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// Chuc nang xe trong bai: lay cac phien gui xe dang active hoac qua gio.
exports.getVehiclesInsideParking = async (req, res) => {
  try {
    const { parkingId, page = 1, limit = 10 } = req.query;

    const query = { status: { $in: ['active', 'overstay'] } };

    if (parkingId && mongoose.Types.ObjectId.isValid(parkingId)) {
      query.parkingId = parkingId;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const sessions = await ParkingSession.find(query)
      .populate('userId', 'name phone email')
      .populate('bookingId')
      .populate('slotId', 'slotNumber slotType')
      .populate('parkingId', 'name address')
      .sort({ entryTime: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ParkingSession.countDocuments(query);

    const data = sessions.map((session) => ({
      ...(session.bookingId?.toObject?.() || {}),
      _id: session._id,
      sessionId: session._id,
      bookingId: session.bookingId?._id || session.bookingId,
      userId: session.userId,
      parkingId: session.parkingId,
      slotId: session.slotId,
      vehicleNumber: session.vehicleNumber,
      vehicleType: session.vehicleType,
      parkedAt: session.entryTime,
      startTime: session.entryTime,
      endTime: session.expectedExitTime,
      bookingStatus: session.status === 'active' ? 'parked' : session.status,
      sessionStatus: session.status,
      fineAmount: session.fineAmount,
    }));

    return res.status(200).json({
      success: true,
      count: data.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      data,
    });
  } catch (error) {
    console.error('Get parked vehicles error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// Chuc nang chi tiet luot xe: lay thong tin booking kem phien gui xe dang mo neu co.
exports.getParkingEntryDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    let booking;
    if (mongoose.Types.ObjectId.isValid(bookingId)) {
      booking = await Booking.findById(bookingId)
        .populate('userId', 'name email phone')
        .populate('slotId', 'slotNumber slotType')
        .populate('parkingId', 'name address');
    } else {
      booking = await Booking.findOne({ bookingId })
        .populate('userId', 'name email phone')
        .populate('slotId', 'slotNumber slotType')
        .populate('parkingId', 'name address');
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    const session = await ParkingSession.findOne({
      bookingId: booking._id,
      status: { $in: ['active', 'overstay'] },
    });

    return res.status(200).json({
      success: true,
      data: {
        ...booking.toObject(),
        session,
      },
    });
  } catch (error) {
    console.error('Get booking details error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// Alias cu giu tuong thich voi frontend/route da ton tai truoc khi clean ten.
exports.verifyParking = exports.createVehicleEntryFromBooking;
exports.getParkedVehicles = exports.getVehiclesInsideParking;
exports.getBookingDetails = exports.getParkingEntryDetails;

exports.getStaffUsers = async (req, res) => {
  try {
    const staffs = await User.find({ role: { $in: ['staff', 'admin'] } }).select('name fullName fullname email role');
    return res.status(200).json({
      success: true,
      data: staffs
    });
  } catch (error) {
    logger.error('Failed to get staff users', { error: error.message });
    return res.status(500).json({
      success: false,
      message: 'Lá»—i server'
    });
  }
};

