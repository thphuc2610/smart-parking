const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const ParkingLot = require('../models/ParkingLot');
const Slot = require('../models/Slot');
const User = require('../models/User');
const AccessCard = require('../models/AccessCard');
const ParkingSession = require('../models/ParkingSession');
const Vehicle = require('../models/Vehicle');
const logger = require('../utils/logger');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const {
  PAYMENT_STATUS,
  BOOKING_STATUS,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES,
  STATUS,
} = require('../constants/appConstants');

const buildPagination = (page = 1, limit = 20) => {
  const normalizedPage = Math.max(parseInt(page, 10) || 1, 1);
  const normalizedLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

  return {
    page: normalizedPage,
    limit: normalizedLimit,
    skip: (normalizedPage - 1) * normalizedLimit,
  };
};

const getDateRange = (from, to) => {
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to) range.$lte = new Date(to);
  return Object.keys(range).length ? range : null;
};

const getCurrentUserId = (req) => req.user?.userId || req.user?._id || null;

const emptyVehicleStats = () => ({
  total: 0,
  car: 0,
  motorbike: 0,
  bicycle: 0,
});

const getVehicleGroup = (vehicleType) => {
  if (vehicleType === 'fourWheeler' || vehicleType === 'heavyVehicle') return 'car';
  if (vehicleType === 'bicycle') return 'bicycle';
  return 'motorbike';
};

const buildVehicleStats = (items) =>
  items.reduce((acc, item) => {
    const group = getVehicleGroup(item.vehicleType);
    acc.total += 1;
    acc[group] += 1;
    return acc;
  }, emptyVehicleStats());

const emptyCapacityByType = () => ({
  car: 0,
  motorbike: 0,
  bicycle: 0,
});

const buildCapacityByType = (slots) =>
  slots.reduce((acc, slot) => {
    const group = getVehicleGroup(slot.slotType);
    acc[group] += 1;
    return acc;
  }, emptyCapacityByType());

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
    },
  );

// @desc    Get dashboard summary
// @route   GET /api/admin/dashboard-summary
// @access  Private/Admin
exports.getDashboardSummary = catchAsync(async (req, res, next) => {
  const { start, end } = getTodayRange();
  const today = start;

  // Total Revenue (All time)
  const allTimeRevenueResult = await Payment.aggregate([
    {
      $match: {
        status: PAYMENT_STATUS.COMPLETED,
      },
    },
    {
      $group: {
        _id: null,
        totalBookingRevenue: {
          $sum: { $cond: [{ $eq: ['$paymentType', 'booking'] }, '$amount', 0] },
        },
        totalFineRevenue: {
          $sum: { $cond: [{ $eq: ['$paymentType', 'fine'] }, '$amount', 0] },
        },
      },
    },
  ]);

  const totalBookingRevenue = allTimeRevenueResult.length > 0 ? allTimeRevenueResult[0].totalBookingRevenue : 0;
  const totalFineRevenue = allTimeRevenueResult.length > 0 ? allTimeRevenueResult[0].totalFineRevenue : 0;
  const totalRevenue = totalBookingRevenue + totalFineRevenue;

  // Total Bookings
  const totalBookings = await Booking.countDocuments();

  // Occupancy Stats
  const totalSlots = await Slot.countDocuments();
  const occupiedSlots = await Slot.countDocuments({
    status: { $in: ['occupied', 'reserved'] },
  });
  const occupancyPercentage = totalSlots > 0 ? ((occupiedSlots / totalSlots) * 100).toFixed(2) : 0;

  // Today's stats
  const vehiclesParkedToday = await Booking.countDocuments({
    bookingStatus: { $in: [BOOKING_STATUS.PARKED, BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.COMPLETED, BOOKING_STATUS.PENDING, BOOKING_STATUS.OVERDUE] },
    createdAt: { $gte: today },
  });

  const [
    entryTodaySessions,
    activeStatsSessions,
    exitTodaySessions,
    parkingLots,
    capacitySlots,
  ] = await Promise.all([
    ParkingSession.find({
      status: { $ne: 'cancelled' },
      entryTime: { $gte: start, $lt: end },
    }).select('vehicleType'),
    ParkingSession.find({
      status: { $in: ['active', 'overstay'] },
    }).select('vehicleType'),
    ParkingSession.find({
      status: 'completed',
      exitTime: { $gte: start, $lt: end },
    })
      .populate('bookingId', 'paymentMethod')
      .select('vehicleType totalAmount fineAmount bookingId paymentMethod')
      .lean(),
    ParkingLot.find({ isActive: true }).select('totalSlots slotsByType'),
    Slot.find({ isActive: true }).select('slotType'),
  ]);

  const revenueBreakdown = buildRevenueBreakdown(exitTodaySessions);
  const capacity = parkingLots.reduce(
    (sum, parking) => sum + Number(parking.totalSlots || 0),
    0,
  );
  const capacityByType = buildCapacityByType(capacitySlots);

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    data: {
      totalBookingRevenue,
      totalFineRevenue,
      totalRevenue,
      totalBookings,
      occupiedSlots,
      availableSlots: totalSlots - occupiedSlots,
      occupancyPercentage,
      vehiclesParkedToday,
      totalSlots,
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
    },
  });
});

// @desc    Get vehicle type statistics
// @route   GET /api/admin/vehicle-stats
// @access  Private/Admin
exports.getVehicleStats = catchAsync(async (req, res, next) => {
  const { startDate, endDate } = req.query;

  let matchQuery = { bookingStatus: { $nin: ['cancelled'] } };

  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
    if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
  }

  const vehicleStats = await Booking.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: '$vehicleType',
        count: { $sum: 1 },
      },
    },
    {
      $sort: { count: -1 },
    },
  ]);

  const totalBookings = vehicleStats.reduce((sum, stat) => sum + stat.count, 0);

  const stats = vehicleStats.map((stat) => ({
    vehicleType: stat._id,
    count: stat.count,
    percentage: totalBookings > 0 ? ((stat.count / totalBookings) * 100).toFixed(2) : 0,
  }));

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    data: {
      totalBookings,
      byType: stats,
    },
  });
});

// @desc    Get revenue statistics
// @route   GET /api/admin/revenue-stats
// @access  Private/Admin
exports.getRevenueStats = catchAsync(async (req, res, next) => {
  const { days = 7 } = req.query;

  const dateFrom = new Date();
  dateFrom.setDate(dateFrom.getDate() - parseInt(days));

  const dailyRevenue = await Payment.aggregate([
    {
      $match: {
        createdAt: { $gte: dateFrom },
        status: PAYMENT_STATUS.COMPLETED,
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        bookingRevenue: {
          $sum: {
            $cond: [{ $eq: ['$paymentType', 'booking'] }, '$amount', 0],
          },
        },
        fineRevenue: {
          $sum: {
            $cond: [{ $eq: ['$paymentType', 'fine'] }, '$amount', 0],
          },
        },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  const totalBookingRevenue = dailyRevenue.reduce((sum, day) => sum + day.bookingRevenue, 0);
  const totalFineRevenue = dailyRevenue.reduce((sum, day) => sum + day.fineRevenue, 0);

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    data: {
      period: `Last ${days} days`,
      totalBookingRevenue,
      totalFineRevenue,
      totalRevenue: totalBookingRevenue + totalFineRevenue,
      dailyBreakdown: dailyRevenue,
    },
  });
});

// @desc    Get booking trends
// @route   GET /api/admin/booking-trends
// @access  Private/Admin
exports.getBookingTrends = catchAsync(async (req, res, next) => {
  const { days = 7 } = req.query;

  const dateFrom = new Date();
  dateFrom.setDate(dateFrom.getDate() - parseInt(days));

  const trends = await Booking.aggregate([
    {
      $match: {
        createdAt: { $gte: dateFrom },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        totalBookings: { $sum: 1 },
        completedBookings: {
          $sum: {
            $cond: [{ $eq: ['$bookingStatus', BOOKING_STATUS.COMPLETED] }, 1, 0],
          },
        },
        cancelledBookings: {
          $sum: {
            $cond: [{ $eq: ['$bookingStatus', BOOKING_STATUS.CANCELLED] }, 1, 0],
          },
        },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    data: {
      period: `Last ${days} days`,
      trends,
    },
  });
});

// @desc    Get fine statistics
// @route   GET /api/admin/fine-stats
// @access  Private/Admin
exports.getFineStats = catchAsync(async (req, res, next) => {
  const { startDate, endDate } = req.query;

  let matchQuery = { paymentType: 'fine', status: PAYMENT_STATUS.COMPLETED };

  if (startDate || endDate) {
    matchQuery.createdAt = {};
    if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
    if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
  }

  // Total fines
  const fineStats = await Payment.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: null,
        totalFines: { $sum: '$amount' },
        totalFineCount: { $sum: 1 },
        averageFine: { $avg: '$amount' },
      },
    },
  ]);

  // Bookings with fines
  const bookedingsWithFines = await Booking.countDocuments({
    fineAmount: { $gt: 0 },
  });

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    data:
      fineStats.length > 0
        ? {
          ...fineStats[0],
          bookingsWithFines: bookedingsWithFines,
        }
        : {
          totalFines: 0,
          totalFineCount: 0,
          averageFine: 0,
          bookingsWithFines: 0,
        },
  });
});

// @desc    Get parking lot performance
// @route   GET /api/admin/parking-performance
// @access  Private/Admin
exports.getParkingPerformance = catchAsync(async (req, res, next) => {
  const parkingLots = await ParkingLot.find({ isActive: true });

  const performance = await Promise.all(
    parkingLots.map(async (parking) => {
      const slots = await Slot.find({ parkingId: parking._id });
      const bookings = await Booking.find({ parkingId: parking._id });

      const occupiedSlots = slots.filter((s) => s.status === 'occupied').length;
      const totalBookings = bookings.length;
      const completedBookings = bookings.filter((b) => b.bookingStatus === BOOKING_STATUS.COMPLETED).length;

      return {
        parkingId: parking._id,
        parkingName: parking.name,
        totalSlots: parking.totalSlots,
        occupiedSlots,
        occupancyRate: parking.totalSlots > 0 ? ((occupiedSlots / parking.totalSlots) * 100).toFixed(2) : 0,
        totalBookings,
        completedBookings,
        revenue: bookings.reduce((sum, b) => sum + (b.totalPaid || 0), 0),
      };
    })
  );

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    count: performance.length,
    data: performance.sort((a, b) => b.revenue - a.revenue),
  });
});

// @desc    Get hourly parking trends
// @route   GET /api/admin/hourly-trends
// @access  Private/Admin
exports.getHourlyTrends = catchAsync(async (req, res, next) => {
  const { start, end } = getTodayRange();

  const hourlyData = await Booking.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: {
          $hour: '$createdAt',
        },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  // Fill missing hours with 0
  const hourlyTrends = [];
  for (let hour = 0; hour < 24; hour++) {
    const found = hourlyData.find((d) => d._id === hour);
    hourlyTrends.push({
      hour: `${hour}:00`,
      vehicles: found ? found.count : 0,
    });
  }

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    data: hourlyTrends,
  });
});

// @desc    Get monthly vehicle/access card registrations for admin web
// @route   GET /api/admin/monthly-vehicles
// @access  Private/Admin
exports.getMonthlyVehicles = catchAsync(async (req, res, next) => {
  const { parkingId, status, search, page, limit } = req.query;
  const pagination = buildPagination(page, limit);
  const query = { cardType: 'monthly' };

  if (parkingId) query.parkingId = parkingId;
  if (status === 'active') {
    query.returnedAt = null;
    query.$or = [{ expiredAt: null }, { expiredAt: { $gte: new Date() } }];
  }
  if (status === 'expired') {
    query.expiredAt = { $lt: new Date() };
  }

  const cards = await AccessCard.find(query)
    .populate('parkingId', 'name code address')
    .populate('userId', 'name phone email')
    .populate('vehicleId', 'vehicleNumber vehicleType brand model color')
    .sort({ updatedAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const normalizedSearch = (search || '').trim().toUpperCase();
  const filteredCards = normalizedSearch
    ? cards.filter((card) => {
      const haystack = [
        card.cardCode,
        card.userId?.name,
        card.userId?.phone,
        card.userId?.email,
        card.vehicleId?.vehicleNumber,
      ]
        .filter(Boolean)
        .join(' ')
        .toUpperCase();
      return haystack.includes(normalizedSearch);
    })
    : cards;

  const total = await AccessCard.countDocuments(query);

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    count: filteredCards.length,
    total,
    page: pagination.page,
    pages: Math.ceil(total / pagination.limit),
    data: filteredCards,
  });
});

// @desc    Create monthly vehicle registration
// @route   POST /api/admin/monthly-vehicles
// @access  Private/Admin
exports.createMonthlyVehicle = catchAsync(async (req, res, next) => {
  const {
    customerName,
    customerPhone,
    customerEmail,
    vehicleNumber,
    vehicleType,
    brand,
    model,
    color,
    parkingId,
    cardCode,
    expiredAt,
    depositAmount = 0,
  } = req.body;

  if (!customerName || !customerPhone || !vehicleNumber || !vehicleType || !parkingId || !cardCode) {
    return next(new AppError(ERROR_MESSAGES.VALIDATION_ERROR, 400));
  }

  const parking = await ParkingLot.findById(parkingId);
  if (!parking) {
    return next(new AppError('Parking lot not found', 404));
  }

  const customerPhoneKey = String(customerPhone).replace(/\W/g, '') || Date.now();
  const normalizedEmail = customerEmail || `monthly-${customerPhoneKey}@monthly.local`;
  let user = await User.findOne({
    $or: [{ phone: customerPhone }, { email: normalizedEmail }],
  });

  if (!user) {
    user = await User.create({
      name: customerName,
      phone: customerPhone,
      email: normalizedEmail,
      password: `MONTHLY-${Date.now()}`,
      role: 'user',
      isVerified: true,
      createdBy: getCurrentUserId(req),
    });
  }

  let vehicle = await Vehicle.findOne({
    userId: user._id,
    vehicleNumber: vehicleNumber.trim().toUpperCase(),
  });

  if (!vehicle) {
    vehicle = await Vehicle.create({
      userId: user._id,
      vehicleType,
      vehicleNumber,
      brand,
      model,
      color,
      identificationMethod: 'rfid',
      createdBy: getCurrentUserId(req),
    });
  }

  const card = await AccessCard.create({
    cardCode,
    cardType: 'monthly',
    parkingId,
    userId: user._id,
    vehicleId: vehicle._id,
    expiredAt: expiredAt ? new Date(expiredAt) : null,
    depositAmount,
    issuedBy: getCurrentUserId(req),
    createdBy: getCurrentUserId(req),
  });

  const populatedCard = await AccessCard.findById(card._id)
    .populate('parkingId', 'name code address')
    .populate('userId', 'name phone email')
    .populate('vehicleId', 'vehicleNumber vehicleType brand model color');

  res.status(201).json({
    success: true,
    message: SUCCESS_MESSAGES.CREATED,
    data: populatedCard,
  });
});

// @desc    Update monthly card status/dates
// @route   PATCH /api/admin/monthly-vehicles/:cardId
// @access  Private/Admin
exports.updateMonthlyVehicle = catchAsync(async (req, res, next) => {
  const allowedFields = ['expiredAt', 'returnedAt', 'depositAmount'];
  const update = allowedFields.reduce((payload, field) => {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      payload[field] = ['expiredAt', 'returnedAt'].includes(field) && req.body[field]
        ? new Date(req.body[field])
        : req.body[field];
    }
    return payload;
  }, { updatedBy: getCurrentUserId(req) });

  const card = await AccessCard.findByIdAndUpdate(req.params.cardId, update, { new: true })
    .populate('parkingId', 'name code address')
    .populate('userId', 'name phone email')
    .populate('vehicleId', 'vehicleNumber vehicleType brand model color');

  if (!card) {
    return next(new AppError('Monthly card not found', 404));
  }

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.UPDATED,
    data: card,
  });
});

// @desc    Get visitor/casual sessions for admin web
// @route   GET /api/admin/visitor-vehicles
// @access  Private/Admin
exports.getVisitorVehicles = catchAsync(async (req, res, next) => {
  const { parkingId, status, from, to, page, limit } = req.query;
  const pagination = buildPagination(page, limit);
  const query = {};

  if (parkingId) query.parkingId = parkingId;
  if (status) query.status = status;
  const entryRange = getDateRange(from, to);
  if (entryRange) query.entryTime = entryRange;

  const sessions = await ParkingSession.find(query)
    .populate('parkingId', 'name code address')
    .populate('slotId', 'slotNumber slotType')
    .populate('userId', 'name phone email')
    .populate('bookingId', 'bookingId bookingType paymentStatus bookingStatus')
    .populate('accessCardId', 'cardCode cardType')
    .populate('entryVerifiedBy', 'name fullName email')
    .populate('exitVerifiedBy', 'name fullName email')
    .sort({ entryTime: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const total = await ParkingSession.countDocuments(query);

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    count: sessions.length,
    total,
    page: pagination.page,
    pages: Math.ceil(total / pagination.limit),
    data: sessions,
  });
});

// @desc    Get recent admin operations data
// @route   GET /api/admin/operations
// @access  Private/Admin
exports.getOperations = catchAsync(async (req, res, next) => {
  const [recentBookings, recentPayments, activeSessions, overdueSessions] = await Promise.all([
    Booking.find()
      .populate('parkingId', 'name')
      .populate('userId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(8),
    Payment.find()
      .populate('bookingId', 'bookingId vehicleNumber')
      .populate('userId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(8),
    ParkingSession.countDocuments({ status: 'active' }),
    ParkingSession.countDocuments({ status: 'overstay' }),
  ]);

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    data: {
      recentBookings,
      recentPayments,
      activeSessionsCount: activeSessions,
      overdueSessionsCount: overdueSessions,
    },
  });
});

// @desc    Get all access cards
// @route   GET /api/admin/cards
// @access  Private/Admin
exports.getCards = catchAsync(async (req, res, next) => {
  const pagination = buildPagination(req.query.page, req.query.limit);
  const { cardType, status, search } = req.query;

  const query = {};
  if (cardType && cardType !== 'all') query.cardType = cardType;
  if (status && status !== 'all') query.status = status;
  if (search) {
    query.cardCode = { $regex: search, $options: 'i' };
  }

  const cards = await AccessCard.find(query)
    .populate('parkingId', 'name')
    .populate('userId', 'name phone')
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const total = await AccessCard.countDocuments(query);

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    count: cards.length,
    total,
    page: pagination.page,
    pages: Math.ceil(total / pagination.limit),
    data: cards,
  });
});

// @desc    Create new access card
// @route   POST /api/admin/cards
// @access  Private/Admin
exports.createCard = catchAsync(async (req, res, next) => {
  const { cardCode, cardType, parkingId, userId, depositAmount } = req.body;

  const existingCard = await AccessCard.findOne({ cardCode: cardCode.toUpperCase() });
  if (existingCard) {
    return next(new AppError('Mã thẻ đã tồn tại trong hệ thống', 400));
  }

  const card = await AccessCard.create({
    cardCode: cardCode.toUpperCase(),
    cardType,
    parkingId,
    userId: userId || null,
    depositAmount: depositAmount || 0,
    createdBy: getCurrentUserId(req),
  });

  res.status(201).json({
    success: true,
    message: SUCCESS_MESSAGES.CREATED,
    data: card,
  });
});

// @desc    Update access card
// @route   PATCH /api/admin/cards/:id
// @access  Private/Admin
exports.updateCard = catchAsync(async (req, res, next) => {
  const card = await AccessCard.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!card) {
    return next(new AppError(ERROR_MESSAGES.NOT_FOUND, 404));
  }

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.UPDATED,
    data: card,
  });
});

// @desc    Delete access card
// @route   DELETE /api/admin/cards/:id
// @access  Private/Admin
exports.deleteCard = catchAsync(async (req, res, next) => {
  const card = await AccessCard.findByIdAndDelete(req.params.id);

  if (!card) {
    return next(new AppError(ERROR_MESSAGES.NOT_FOUND, 404));
  }

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.DELETED,
    data: null,
  });
});

/**
 * Get system audit logs
 */
exports.getAuditLogs = catchAsync(async (req, res, next) => {
  const pagination = buildPagination(req.query.page, req.query.limit);
  const { module, action, from, to } = req.query;

  const query = {};
  if (module && module !== 'all') query.module = module;
  if (action) query.action = { $regex: action, $options: 'i' };

  const dateRange = getDateRange(from, to);
  if (dateRange) query.createdAt = dateRange;

  const logs = await AuditLog.find(query)
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const total = await AuditLog.countDocuments(query);

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    total,
    page: pagination.page,
    limit: pagination.limit,
    data: logs,
  });
});

/**
 * Update user status or info
 */
exports.updateUser = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, email, phone, role, status, username } = req.body;

  const dbRole = role === 'customer' ? 'user' : role;
  const updateData = { name, email, phone, role: dbRole, status, username };

  const user = await User.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    return next(new AppError(ERROR_MESSAGES.NOT_FOUND, 404));
  }

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.UPDATED,
    data: user,
  });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  
  const user = await User.findByIdAndDelete(id);

  if (!user) {
    return next(new AppError(ERROR_MESSAGES.NOT_FOUND, 404));
  }

  res.status(200).json({
    success: true,
    message: 'Xóa người dùng thành công',
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = catchAsync(async (req, res, next) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  
  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    data: users
  });
});

// @desc    Create a new user from admin panel
// @route   POST /api/admin/users
// @access  Private/Admin
exports.createUser = catchAsync(async (req, res, next) => {
  const { name, email, phone, password, role, status, username } = req.body;

  if (!name || !email || !password || !phone) {
    return next(new AppError('Vui lòng nhập đầy đủ họ tên, email, số điện thoại và mật khẩu', 400));
  }

  // Check if email, phone, or username exists
  const existingUser = await User.findOne({
    $or: [{ email }, { phone }, ...(username ? [{ username }] : [])]
  });

  if (existingUser) {
    if (existingUser.email === email) {
      return next(new AppError('Email đã được sử dụng', 400));
    }
    if (existingUser.phone === phone) {
      return next(new AppError('Số điện thoại đã được sử dụng', 400));
    }
    if (username && existingUser.username === username) {
      return next(new AppError('Tên tài khoản đã được sử dụng', 400));
    }
  }

  const dbRole = role === 'customer' ? 'user' : role;
  
  const user = await User.create({
    name,
    email,
    phone,
    username,
    password, 
    role: dbRole,
    status: status === 'active' ? 'active' : 'locked',
    isVerified: true,
    createdBy: getCurrentUserId(req)
  });

  user.password = undefined;

  res.status(201).json({
    success: true,
    message: 'Tạo người dùng thành công',
    data: user
  });
});
// ... appended code

// @desc    Get all bookings with pagination and filters
// @route   GET /api/admin/bookings
// @access  Private/Admin
exports.getBookings = catchAsync(async (req, res, next) => {
  const { page, limit, status, parkingId, search, startDate, endDate } = req.query;
  const pagination = buildPagination(page, limit);

  const query = {};

  if (status && status !== 'all') {
    query.bookingStatus = status;
  }

  if (parkingId && parkingId !== 'all') {
    query.parkingId = parkingId;
  }

  if (search) {
    query.$or = [
      { bookingId: { $regex: search, $options: 'i' } },
      { vehicleNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const dateRange = getDateRange(startDate, endDate);
  if (dateRange) {
    query.startTime = dateRange;
  }

  const bookings = await Booking.find(query)
    .populate('userId', 'name phone email')
    .populate('parkingId', 'name')
    .populate('slotId', 'slotCode')
    .sort({ createdAt: -1 })
    .skip(pagination.skip)
    .limit(pagination.limit);

  const total = await Booking.countDocuments(query);

  res.status(200).json({
    success: true,
    message: SUCCESS_MESSAGES.FETCHED,
    data: {
      bookings,
      pagination: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        pages: Math.ceil(total / pagination.limit),
      }
    }
  });
});

// @desc    Update a booking from admin panel
// @route   PATCH /api/admin/bookings/:id
// @access  Private/Admin
exports.updateBooking = catchAsync(async (req, res, next) => {
  const { bookingStatus } = req.body;
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return next(new AppError('KhÃ´ng tÃ¬m tháº¥y dá»¯ liá»‡u Ä‘áº·t chá»—', 404));
  }

  if (bookingStatus) {
    booking.bookingStatus = bookingStatus;
    if (bookingStatus === 'cancelled') {
      booking.cancelledAt = new Date();
    }
    if (bookingStatus === 'confirmed') {
      booking.confirmedAt = new Date();
    }
  }

  await booking.save();

  res.status(200).json({
    success: true,
    message: 'Cáº­p nháº­t tráº¡ng thÃ¡i Ä‘áº·t chá»— thÃ nh cÃ´ng',
    data: booking
  });
});

// @desc    Delete a booking from admin panel
// @route   DELETE /api/admin/bookings/:id
// @access  Private/Admin
exports.deleteBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return next(new AppError('KhÃ´ng tÃ¬m tháº¥y dá»¯ liá»‡u Ä‘áº·t chá»—', 404));
  }

  await booking.deleteOne();

  res.status(200).json({
    success: true,
    message: 'XÃ³a dá»¯ liá»‡u Ä‘áº·t chá»— thÃ nh cÃ´ng'
  });
});
