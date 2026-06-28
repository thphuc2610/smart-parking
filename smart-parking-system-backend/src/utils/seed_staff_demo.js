const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const ParkingLot = require('../models/ParkingLot');
const Slot = require('../models/Slot');
const Booking = require('../models/Booking');
const ParkingSession = require('../models/ParkingSession');
const Device = require('../models/Device');
const Payment = require('../models/Payment');
const Feedback = require('../models/Feedback');
const Role = require('../models/Role');
const Status = require('../models/Status');
const Vehicle = require('../models/Vehicle');
const ParkingZone = require('../models/ParkingZone');
const AccessCard = require('../models/AccessCard');

dotenv.config();

const DEMO_TAG = '[staff-demo]';

const connectDB = async () => {
  await mongoose.connect(
    process.env.MONGO_URI || 'mongodb://localhost:27017/parking_system',
  );
};

const upsertUser = async ({ email, phone, password, role, roleId, statusId, name }) => {
  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      roleId: roleId || null,
      statusId: statusId || null,
      isVerified: true,
    });
    return user;
  }

  user.name = name;
  user.phone = phone;
  user.role = role;
  user.roleId = roleId || user.roleId || null;
  user.statusId = statusId || user.statusId || null;
  user.isVerified = true;

  if (password) {
    user.password = password;
  }

  await user.save();
  return user;
};

const upsertSlot = async ({ parkingId, zoneId, slotNumber, slotType, status, statusId }) =>
  Slot.findOneAndUpdate(
    { parkingId, slotNumber },
    {
      parkingId,
      zoneId: zoneId || null,
      slotNumber,
      code: slotNumber,
      slotType,
      status,
      statusId: statusId || null,
      isActive: true,
      currentBookingId: null,
      currentSessionId: null,
      lastOccupiedBy: null,
      lastOccupiedTime: null,
    },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const upsertBooking = async (payload) =>
  Booking.findOneAndUpdate(
    { bookingId: payload.bookingId },
    payload,
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const upsertPayment = async (payload) =>
  Payment.findOneAndUpdate(
    { transactionId: payload.transactionId },
    payload,
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const upsertSession = async (payload) =>
  ParkingSession.findOneAndUpdate(
    { sessionCode: payload.sessionCode },
    payload,
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const upsertRole = async (payload) =>
  Role.findOneAndUpdate(
    { name: payload.name },
    payload,
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const upsertStatus = async (payload) =>
  Status.findOneAndUpdate(
    { type: payload.type, code: payload.code },
    payload,
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const upsertVehicle = async (payload) =>
  Vehicle.findOneAndUpdate(
    { userId: payload.userId, vehicleNumber: payload.vehicleNumber },
    payload,
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const upsertZone = async (payload) =>
  ParkingZone.findOneAndUpdate(
    { parkingId: payload.parkingId, code: payload.code },
    payload,
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const upsertAccessCard = async (payload) =>
  AccessCard.findOneAndUpdate(
    { cardCode: payload.cardCode },
    payload,
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const buildDate = (hoursOffset, minutesOffset = 0) =>
  new Date(Date.now() + hoursOffset * 60 * 60 * 1000 + minutesOffset * 60 * 1000);

const seedStaffDemo = async () => {
  await connectDB();

  const now = new Date();
  const demoEmails = [
    'admin@example.com',
    'staff@example.com',
    'an.demo@example.com',
    'binh.demo@example.com',
    'chau.demo@example.com',
  ];

  await Promise.all([
    Booking.deleteMany({ bookingId: /^DEMO-BK-/ }),
    ParkingSession.deleteMany({ sessionCode: /^DEMO-PS-/ }),
    Payment.deleteMany({ transactionId: /^DEMO-TXN-/ }),
    Vehicle.deleteMany({ notes: new RegExp(DEMO_TAG.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }),
    AccessCard.deleteMany({ cardCode: /^DEMO-CARD-/ }),
    ParkingZone.deleteMany({ code: /^DEMO-/ }),
    Feedback.deleteMany({ subject: new RegExp(DEMO_TAG.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }),
    User.deleteMany({
      $or: [
        { email: { $in: demoEmails } },
        { phone: /^09000000/ },
      ],
    }),
  ]);

  const roleDocs = await Promise.all([
    upsertRole({ name: 'admin', isActive: true }),
    upsertRole({ name: 'staff', isActive: true }),
    upsertRole({ name: 'user', isActive: true }),
  ]);
  const roles = Object.fromEntries(roleDocs.map((role) => [role.name, role]));

  const statusDocs = await Promise.all([
    upsertStatus({ type: 'common', code: 'active', name: 'Active', color: '#16a34a', sortOrder: 1 }),
    upsertStatus({ type: 'common', code: 'inactive', name: 'Inactive', color: '#64748b', sortOrder: 2 }),
    upsertStatus({ type: 'slot', code: 'available', name: 'Available', color: '#16a34a', sortOrder: 1 }),
    upsertStatus({ type: 'slot', code: 'occupied', name: 'Occupied', color: '#dc2626', sortOrder: 2 }),
    upsertStatus({ type: 'slot', code: 'reserved', name: 'Reserved', color: '#f59e0b', sortOrder: 3 }),
    upsertStatus({ type: 'slot', code: 'maintenance', name: 'Maintenance', color: '#64748b', sortOrder: 4 }),
    upsertStatus({ type: 'booking', code: 'confirmed', name: 'Confirmed', color: '#2563eb', sortOrder: 1 }),
    upsertStatus({ type: 'booking', code: 'parked', name: 'Parked', color: '#16a34a', sortOrder: 2 }),
    upsertStatus({ type: 'booking', code: 'completed', name: 'Completed', color: '#64748b', sortOrder: 3 }),
    upsertStatus({ type: 'session', code: 'active', name: 'Active', color: '#16a34a', sortOrder: 1 }),
    upsertStatus({ type: 'session', code: 'overstay', name: 'Overstay', color: '#dc2626', sortOrder: 2 }),
    upsertStatus({ type: 'session', code: 'completed', name: 'Completed', color: '#64748b', sortOrder: 3 }),
    upsertStatus({ type: 'payment', code: 'completed', name: 'Completed', color: '#16a34a', sortOrder: 1 }),
    upsertStatus({ type: 'payment', code: 'pending', name: 'Pending', color: '#f59e0b', sortOrder: 2 }),
    upsertStatus({ type: 'device', code: 'online', name: 'Online', color: '#16a34a', sortOrder: 1 }),
    upsertStatus({ type: 'device', code: 'offline', name: 'Offline', color: '#64748b', sortOrder: 2 }),
    upsertStatus({ type: 'access_card', code: 'active', name: 'Active', color: '#16a34a', sortOrder: 1 }),
  ]);
  const statusByKey = Object.fromEntries(
    statusDocs.map((status) => [`${status.type}:${status.code}`, status]),
  );

  const [admin, staff, userA, userB, userC] = await Promise.all([
    upsertUser({
      name: 'Demo Admin',
      email: 'admin@example.com',
      phone: '0900000001',
      password: 'admin123',
      role: 'admin',
      roleId: roles.admin._id,
      statusId: statusByKey['common:active']._id,
    }),
    upsertUser({
      name: 'Demo Staff',
      email: 'staff@example.com',
      phone: '0900000002',
      password: 'staff123',
      role: 'staff',
      roleId: roles.staff._id,
      statusId: statusByKey['common:active']._id,
    }),
    upsertUser({
      name: 'Nguyen Van An',
      email: 'an.demo@example.com',
      phone: '0900000011',
      password: 'user123',
      role: 'user',
      roleId: roles.user._id,
      statusId: statusByKey['common:active']._id,
    }),
    upsertUser({
      name: 'Tran Thi Binh',
      email: 'binh.demo@example.com',
      phone: '0900000012',
      password: 'user123',
      role: 'user',
      roleId: roles.user._id,
      statusId: statusByKey['common:active']._id,
    }),
    upsertUser({
      name: 'Le Minh Chau',
      email: 'chau.demo@example.com',
      phone: '0900000013',
      password: 'user123',
      role: 'user',
      roleId: roles.user._id,
      statusId: statusByKey['common:active']._id,
    }),
  ]);

  const parking = await ParkingLot.findOneAndUpdate(
    { name: 'VehicleFlow Demo Parking' },
    {
      name: 'VehicleFlow Demo Parking',
      address: '123 Nguyen Trai, Quan 1',
      city: 'Ho Chi Minh',
      location: { type: 'Point', coordinates: [106.700981, 10.776889] },
      totalSlots: 18,
      code: 'DEMO-LOT-01',
      slotsByType: {
        twoWheeler: 10,
        threeWheeler: 0,
        fourWheeler: 6,
        heavyVehicle: 2,
      },
      hourlyRate: 12000,
      ratesByType: {
        twoWheeler: 5000,
        threeWheeler: 8000,
        fourWheeler: 20000,
        heavyVehicle: 35000,
      },
      maxHours: 24,
      overStayFinePerHour: 25000,
      openTime: '00:00',
      closeTime: '23:59',
      contactPhone: '0900000999',
      statusId: statusByKey['common:active']._id,
      createdBy: admin._id,
      updatedBy: admin._id,
      isActive: true,
    },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

  const zoneA = await upsertZone({
    parkingId: parking._id,
    name: 'Khu A - Xe may',
    code: 'DEMO-A',
    floor: 1,
    zoneType: 'normal',
    totalSlots: 10,
    availableSlots: 7,
    statusId: statusByKey['common:active']._id,
    sortOrder: 1,
    createdBy: admin._id,
    updatedBy: admin._id,
  });
  const zoneB = await upsertZone({
    parkingId: parking._id,
    name: 'Khu B - Oto',
    code: 'DEMO-B',
    floor: 1,
    zoneType: 'normal',
    totalSlots: 6,
    availableSlots: 4,
    statusId: statusByKey['common:active']._id,
    sortOrder: 2,
    createdBy: admin._id,
    updatedBy: admin._id,
  });
  const zoneC = await upsertZone({
    parkingId: parking._id,
    name: 'Khu C - Xe lon',
    code: 'DEMO-C',
    floor: 1,
    zoneType: 'normal',
    totalSlots: 2,
    availableSlots: 1,
    statusId: statusByKey['common:active']._id,
    sortOrder: 3,
    createdBy: admin._id,
    updatedBy: admin._id,
  });

  await Device.deleteMany({ code: /^DEMO-/ });
  const deviceDocs = await Device.insertMany([
    {
      name: 'Camera cong vao',
      code: 'DEMO-CAM-ENTRY-01',
      type: 'camera',
      parkingId: parking._id,
      zoneId: zoneA._id,
      locationLabel: 'Lan vao',
      status: 'online',
      statusId: statusByKey['device:online']._id,
      ipAddress: '192.168.10.21',
      lastSeenAt: now,
      lastSeen: now,
      metadata: { lane: 'entry', streamUrl: 'demo://camera-entry' },
      config: { lane: 'entry' },
      createdBy: admin._id,
      updatedBy: admin._id,
      isActive: true,
    },
    {
      name: 'Camera cong ra',
      code: 'DEMO-CAM-EXIT-01',
      type: 'camera',
      parkingId: parking._id,
      zoneId: zoneA._id,
      locationLabel: 'Lan ra',
      status: 'online',
      statusId: statusByKey['device:online']._id,
      ipAddress: '192.168.10.22',
      lastSeenAt: now,
      lastSeen: now,
      metadata: { lane: 'exit', streamUrl: 'demo://camera-exit' },
      config: { lane: 'exit' },
      createdBy: admin._id,
      updatedBy: admin._id,
      isActive: true,
    },
    {
      name: 'Barrier cong chinh',
      code: 'DEMO-BARRIER-01',
      type: 'barrier',
      parkingId: parking._id,
      zoneId: zoneA._id,
      locationLabel: 'Cong chinh',
      status: 'online',
      statusId: statusByKey['device:online']._id,
      ipAddress: '192.168.10.31',
      lastSeenAt: now,
      lastSeen: now,
      metadata: { lane: 'entry-exit' },
      config: { lane: 'entry-exit' },
      createdBy: admin._id,
      updatedBy: admin._id,
      isActive: true,
    },
    {
      name: 'Bang LED cong',
      code: 'DEMO-LED-01',
      type: 'led',
      parkingId: parking._id,
      zoneId: zoneA._id,
      locationLabel: 'Truoc cabin',
      status: 'online',
      statusId: statusByKey['device:online']._id,
      ipAddress: '192.168.10.41',
      lastSeenAt: now,
      lastSeen: now,
      metadata: { message: 'VehicleFlow Demo Parking' },
      config: { message: 'VehicleFlow Demo Parking' },
      createdBy: admin._id,
      updatedBy: admin._id,
      isActive: true,
    },
    {
      name: 'Cam bien slot A01',
      code: 'DEMO-SENSOR-A01',
      type: 'sensor',
      parkingId: parking._id,
      zoneId: zoneA._id,
      locationLabel: 'A01',
      status: 'online',
      statusId: statusByKey['device:online']._id,
      ipAddress: '192.168.10.51',
      lastSeenAt: now,
      lastSeen: now,
      metadata: { slotNumber: 'A01' },
      config: { slotNumber: 'A01' },
      createdBy: admin._id,
      updatedBy: admin._id,
      isActive: true,
    },
  ]);
  const deviceByCode = Object.fromEntries(deviceDocs.map((device) => [device.code, device]));

  const slotPayloads = [
    ['A01', 'twoWheeler', 'occupied'],
    ['A02', 'twoWheeler', 'occupied'],
    ['A03', 'twoWheeler', 'reserved'],
    ['A04', 'twoWheeler', 'available'],
    ['A05', 'twoWheeler', 'available'],
    ['A06', 'twoWheeler', 'available'],
    ['A07', 'twoWheeler', 'available'],
    ['A08', 'twoWheeler', 'available'],
    ['A09', 'twoWheeler', 'available'],
    ['A10', 'twoWheeler', 'available'],
    ['B01', 'fourWheeler', 'occupied'],
    ['B02', 'fourWheeler', 'reserved'],
    ['B03', 'fourWheeler', 'available'],
    ['B04', 'fourWheeler', 'available'],
    ['B05', 'fourWheeler', 'available'],
    ['B06', 'fourWheeler', 'available'],
    ['C01', 'heavyVehicle', 'available'],
    ['C02', 'heavyVehicle', 'maintenance'],
  ];

  const slotDocs = await Promise.all(
    slotPayloads.map(([slotNumber, slotType, status]) => {
      const zoneId = slotNumber.startsWith('B')
        ? zoneB._id
        : slotNumber.startsWith('C')
          ? zoneC._id
          : zoneA._id;

      return upsertSlot({
        parkingId: parking._id,
        zoneId,
        slotNumber,
        slotType,
        status,
        statusId: statusByKey[`slot:${status}`]?._id || null,
      });
    }),
  );

  const slotByNumber = Object.fromEntries(
    slotDocs.map((slot) => [slot.slotNumber, slot]),
  );

  await Slot.findByIdAndUpdate(slotByNumber.A01._id, {
    sensorDeviceId: deviceByCode['DEMO-SENSOR-A01']._id,
  });

  const [vehiclePendingMoto, vehiclePendingCar, vehicleActiveMoto, vehicleActiveCar, vehicleOverstay, vehicleCompleted] = await Promise.all([
    upsertVehicle({
      userId: userA._id,
      vehicleType: 'twoWheeler',
      vehicleNumber: '59A1-12345',
      brand: 'Honda',
      model: 'Vision',
      color: 'Trang',
      statusId: statusByKey['common:active']._id,
      identificationMethod: 'plate',
      isDefault: true,
      notes: `${DEMO_TAG} vehicle pending moto`,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
    upsertVehicle({
      userId: userB._id,
      vehicleType: 'fourWheeler',
      vehicleNumber: '51G-67890',
      brand: 'Toyota',
      model: 'Vios',
      color: 'Den',
      statusId: statusByKey['common:active']._id,
      identificationMethod: 'plate',
      isDefault: true,
      notes: `${DEMO_TAG} vehicle pending car`,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
    upsertVehicle({
      userId: userC._id,
      vehicleType: 'twoWheeler',
      vehicleNumber: '59X2-24680',
      brand: 'Yamaha',
      model: 'Sirius',
      color: 'Do',
      statusId: statusByKey['common:active']._id,
      identificationMethod: 'rfid',
      isDefault: true,
      notes: `${DEMO_TAG} vehicle active moto`,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
    upsertVehicle({
      userId: userA._id,
      vehicleType: 'fourWheeler',
      vehicleNumber: '30F-11223',
      brand: 'Mazda',
      model: 'CX-5',
      color: 'Xam',
      statusId: statusByKey['common:active']._id,
      identificationMethod: 'rfid',
      notes: `${DEMO_TAG} vehicle active car`,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
    upsertVehicle({
      userId: userB._id,
      vehicleType: 'twoWheeler',
      vehicleNumber: '60B1-99887',
      brand: 'Honda',
      model: 'Wave',
      color: 'Xanh',
      statusId: statusByKey['common:active']._id,
      identificationMethod: 'rfid',
      notes: `${DEMO_TAG} vehicle overstay`,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
    upsertVehicle({
      userId: userC._id,
      vehicleType: 'twoWheeler',
      vehicleNumber: '59T1-55667',
      brand: 'Suzuki',
      model: 'Address',
      color: 'Bac',
      statusId: statusByKey['common:active']._id,
      identificationMethod: 'rfid',
      notes: `${DEMO_TAG} vehicle completed`,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
  ]);

  const pendingBookings = await Promise.all([
    upsertBooking({
      bookingId: 'DEMO-BK-PENDING-MOTO-01',
      userId: userA._id,
      parkingId: parking._id,
      slotId: slotByNumber.A03._id,
      zoneId: zoneA._id,
      vehicleId: vehiclePendingMoto._id,
      vehicleType: 'twoWheeler',
      vehicleNumber: '59A1-12345',
      startTime: buildDate(-0.25),
      endTime: buildDate(3.75),
      bookingAmount: 20000,
      totalPaid: 20000,
      paymentStatus: 'completed',
      paymentStatusId: statusByKey['payment:completed']._id,
      bookingStatus: 'confirmed',
      bookingStatusId: statusByKey['booking:confirmed']._id,
      bookingType: 'advance',
      isParked: false,
      notes: `${DEMO_TAG} booking cho xe may dang cho vao bai`,
    }),
    upsertBooking({
      bookingId: 'DEMO-BK-PENDING-CAR-01',
      userId: userB._id,
      parkingId: parking._id,
      slotId: slotByNumber.B02._id,
      zoneId: zoneB._id,
      vehicleId: vehiclePendingCar._id,
      vehicleType: 'fourWheeler',
      vehicleNumber: '51G-67890',
      startTime: buildDate(0.5),
      endTime: buildDate(4.5),
      bookingAmount: 80000,
      totalPaid: 80000,
      paymentStatus: 'completed',
      paymentStatusId: statusByKey['payment:completed']._id,
      bookingStatus: 'confirmed',
      bookingStatusId: statusByKey['booking:confirmed']._id,
      bookingType: 'advance',
      isParked: false,
      notes: `${DEMO_TAG} booking cho oto dang cho vao bai`,
    }),
  ]);

  const activeBookingA = await upsertBooking({
    bookingId: 'DEMO-BK-ACTIVE-MOTO-01',
    userId: userC._id,
    parkingId: parking._id,
    slotId: slotByNumber.A01._id,
    zoneId: zoneA._id,
    vehicleId: vehicleActiveMoto._id,
    vehicleType: 'twoWheeler',
    vehicleNumber: '59X2-24680',
    startTime: buildDate(-2),
    endTime: buildDate(2),
    bookingAmount: 20000,
    totalPaid: 20000,
    paymentStatus: 'completed',
    paymentStatusId: statusByKey['payment:completed']._id,
    bookingStatus: 'parked',
    bookingStatusId: statusByKey['booking:parked']._id,
    bookingType: 'advance',
    isParked: true,
    parkedAt: buildDate(-2),
    staffVerificationId: staff._id,
    notes: `${DEMO_TAG} xe may dang trong bai`,
  });

  const activeBookingB = await upsertBooking({
    bookingId: 'DEMO-BK-ACTIVE-CAR-01',
    userId: userA._id,
    parkingId: parking._id,
    slotId: slotByNumber.B01._id,
    zoneId: zoneB._id,
    vehicleId: vehicleActiveCar._id,
    vehicleType: 'fourWheeler',
    vehicleNumber: '30F-11223',
    startTime: buildDate(-1.5),
    endTime: buildDate(1.5),
    bookingAmount: 60000,
    totalPaid: 60000,
    paymentStatus: 'completed',
    paymentStatusId: statusByKey['payment:completed']._id,
    bookingStatus: 'parked',
    bookingStatusId: statusByKey['booking:parked']._id,
    bookingType: 'advance',
    isParked: true,
    parkedAt: buildDate(-1.5),
    staffVerificationId: staff._id,
    notes: `${DEMO_TAG} oto dang trong bai`,
  });

  const overstayBooking = await upsertBooking({
    bookingId: 'DEMO-BK-OVERSTAY-01',
    userId: userB._id,
    parkingId: parking._id,
    slotId: slotByNumber.A02._id,
    zoneId: zoneA._id,
    vehicleId: vehicleOverstay._id,
    vehicleType: 'twoWheeler',
    vehicleNumber: '60B1-99887',
    startTime: buildDate(-5),
    endTime: buildDate(-1),
    bookingAmount: 20000,
    totalPaid: 20000,
    fineAmount: 25000,
    paymentStatus: 'completed',
    paymentStatusId: statusByKey['payment:completed']._id,
    bookingStatus: 'parked',
    bookingStatusId: statusByKey['booking:parked']._id,
    bookingType: 'advance',
    isParked: true,
    parkedAt: buildDate(-5),
    staffVerificationId: staff._id,
    notes: `${DEMO_TAG} xe dang qua gio`,
  });

  const completedBooking = await upsertBooking({
    bookingId: 'DEMO-BK-COMPLETED-01',
    userId: userC._id,
    parkingId: parking._id,
    slotId: slotByNumber.A04._id,
    zoneId: zoneA._id,
    vehicleId: vehicleCompleted._id,
    vehicleType: 'twoWheeler',
    vehicleNumber: '59T1-55667',
    startTime: buildDate(-6),
    endTime: buildDate(-2),
    bookingAmount: 20000,
    totalPaid: 20000,
    paymentStatus: 'completed',
    paymentStatusId: statusByKey['payment:completed']._id,
    bookingStatus: 'completed',
    bookingStatusId: statusByKey['booking:completed']._id,
    bookingType: 'advance',
    isParked: false,
    parkedAt: buildDate(-6),
    unparkedAt: buildDate(-2),
    staffVerificationId: staff._id,
    notes: `${DEMO_TAG} xe da ra trong ngay`,
  });

  const [cardActiveMoto, cardActiveCar, cardOverstay, cardCompleted] = await Promise.all([
    upsertAccessCard({
      cardCode: 'DEMO-CARD-A01',
      cardType: 'rfid',
      parkingId: parking._id,
      userId: userC._id,
      vehicleId: vehicleActiveMoto._id,
      issuedAt: buildDate(-24),
      expiredAt: buildDate(24 * 30),
      issuedBy: staff._id,
      depositAmount: 50000,
      statusId: statusByKey['access_card:active']._id,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
    upsertAccessCard({
      cardCode: 'DEMO-CARD-B01',
      cardType: 'rfid',
      parkingId: parking._id,
      userId: userA._id,
      vehicleId: vehicleActiveCar._id,
      issuedAt: buildDate(-24),
      expiredAt: buildDate(24 * 30),
      issuedBy: staff._id,
      depositAmount: 100000,
      statusId: statusByKey['access_card:active']._id,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
    upsertAccessCard({
      cardCode: 'DEMO-CARD-A02',
      cardType: 'rfid',
      parkingId: parking._id,
      userId: userB._id,
      vehicleId: vehicleOverstay._id,
      issuedAt: buildDate(-24),
      expiredAt: buildDate(24 * 30),
      issuedBy: staff._id,
      depositAmount: 50000,
      statusId: statusByKey['access_card:active']._id,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
    upsertAccessCard({
      cardCode: 'DEMO-CARD-A04',
      cardType: 'rfid',
      parkingId: parking._id,
      userId: userC._id,
      vehicleId: vehicleCompleted._id,
      issuedAt: buildDate(-24),
      expiredAt: buildDate(24 * 30),
      issuedBy: staff._id,
      depositAmount: 50000,
      statusId: statusByKey['access_card:active']._id,
      createdBy: staff._id,
      updatedBy: staff._id,
    }),
  ]);

  const sessions = await Promise.all([
    upsertSession({
      sessionCode: 'DEMO-PS-ACTIVE-MOTO-01',
      parkingId: parking._id,
      slotId: slotByNumber.A01._id,
      zoneId: zoneA._id,
      bookingId: activeBookingA._id,
      userId: userC._id,
      vehicleId: vehicleActiveMoto._id,
      accessCardId: cardActiveMoto._id,
      vehicleNumber: activeBookingA.vehicleNumber,
      vehicleType: activeBookingA.vehicleType,
      entryTime: buildDate(-2),
      expectedExitTime: buildDate(2),
      status: 'active',
      statusId: statusByKey['session:active']._id,
      entryMethod: 'booking',
      entryVerifiedBy: staff._id,
      entryDeviceId: deviceByCode['DEMO-CAM-ENTRY-01']._id,
      totalAmount: 20000,
      paymentStatus: 'completed',
      paymentStatusId: statusByKey['payment:completed']._id,
      entryImageUrl: 'https://placehold.co/640x360/e0f2fe/0f172a?text=Entry+59X2-24680',
      notes: `${DEMO_TAG} active moto session`,
    }),
    upsertSession({
      sessionCode: 'DEMO-PS-ACTIVE-CAR-01',
      parkingId: parking._id,
      slotId: slotByNumber.B01._id,
      zoneId: zoneB._id,
      bookingId: activeBookingB._id,
      userId: userA._id,
      vehicleId: vehicleActiveCar._id,
      accessCardId: cardActiveCar._id,
      vehicleNumber: activeBookingB.vehicleNumber,
      vehicleType: activeBookingB.vehicleType,
      entryTime: buildDate(-1.5),
      expectedExitTime: buildDate(1.5),
      status: 'active',
      statusId: statusByKey['session:active']._id,
      entryMethod: 'booking',
      entryVerifiedBy: staff._id,
      entryDeviceId: deviceByCode['DEMO-CAM-ENTRY-01']._id,
      totalAmount: 60000,
      paymentStatus: 'completed',
      paymentStatusId: statusByKey['payment:completed']._id,
      entryImageUrl: 'https://placehold.co/640x360/dbeafe/0f172a?text=Entry+30F-11223',
      notes: `${DEMO_TAG} active car session`,
    }),
    upsertSession({
      sessionCode: 'DEMO-PS-OVERSTAY-01',
      parkingId: parking._id,
      slotId: slotByNumber.A02._id,
      zoneId: zoneA._id,
      bookingId: overstayBooking._id,
      userId: userB._id,
      vehicleId: vehicleOverstay._id,
      accessCardId: cardOverstay._id,
      vehicleNumber: overstayBooking.vehicleNumber,
      vehicleType: overstayBooking.vehicleType,
      entryTime: buildDate(-5),
      expectedExitTime: buildDate(-1),
      status: 'overstay',
      statusId: statusByKey['session:overstay']._id,
      entryMethod: 'booking',
      entryVerifiedBy: staff._id,
      entryDeviceId: deviceByCode['DEMO-CAM-ENTRY-01']._id,
      totalAmount: 20000,
      fineAmount: 25000,
      paymentStatus: 'pending',
      paymentStatusId: statusByKey['payment:pending']._id,
      entryImageUrl: 'https://placehold.co/640x360/fee2e2/7f1d1d?text=Overstay+60B1-99887',
      notes: `${DEMO_TAG} overstay session`,
    }),
    upsertSession({
      sessionCode: 'DEMO-PS-COMPLETED-01',
      parkingId: parking._id,
      slotId: slotByNumber.A04._id,
      zoneId: zoneA._id,
      bookingId: completedBooking._id,
      userId: userC._id,
      vehicleId: vehicleCompleted._id,
      accessCardId: cardCompleted._id,
      vehicleNumber: completedBooking.vehicleNumber,
      vehicleType: completedBooking.vehicleType,
      entryTime: buildDate(-6),
      expectedExitTime: buildDate(-2),
      exitTime: buildDate(-2),
      status: 'completed',
      statusId: statusByKey['session:completed']._id,
      entryMethod: 'booking',
      entryVerifiedBy: staff._id,
      entryDeviceId: deviceByCode['DEMO-CAM-ENTRY-01']._id,
      exitVerifiedBy: staff._id,
      exitDeviceId: deviceByCode['DEMO-CAM-EXIT-01']._id,
      totalAmount: 20000,
      paymentStatus: 'completed',
      paymentStatusId: statusByKey['payment:completed']._id,
      entryImageUrl: 'https://placehold.co/640x360/e0f2fe/0f172a?text=Entry+59T1-55667',
      exitImageUrl: 'https://placehold.co/640x360/dcfce7/14532d?text=Exit+59T1-55667',
      notes: `${DEMO_TAG} completed session`,
    }),
  ]);

  await Promise.all([
    ...pendingBookings.map((booking, index) =>
      upsertPayment({
        transactionId: `DEMO-TXN-PENDING-${index + 1}`,
        bookingId: booking._id,
        userId: booking.userId,
        amount: booking.bookingAmount,
        totalAmount: booking.bookingAmount,
        paymentType: 'booking',
        paymentMethod: 'qr',
        status: 'completed',
        paymentStatusId: statusByKey['payment:completed']._id,
        provider: 'demo',
        paidAt: now,
        collectedBy: staff._id,
        description: `${DEMO_TAG} thanh toan booking cho xe cho vao`,
      }),
    ),
    upsertPayment({
      transactionId: 'DEMO-TXN-ACTIVE-MOTO-01',
      bookingId: activeBookingA._id,
      sessionId: sessions[0]._id,
      userId: activeBookingA.userId,
      amount: activeBookingA.bookingAmount,
      totalAmount: activeBookingA.bookingAmount,
      paymentType: 'booking',
      paymentMethod: 'qr',
      status: 'completed',
      paymentStatusId: statusByKey['payment:completed']._id,
      provider: 'demo',
      paidAt: now,
      collectedBy: staff._id,
      description: `${DEMO_TAG} thanh toan xe dang trong bai`,
    }),
    upsertPayment({
      transactionId: 'DEMO-TXN-ACTIVE-CAR-01',
      bookingId: activeBookingB._id,
      sessionId: sessions[1]._id,
      userId: activeBookingB.userId,
      amount: activeBookingB.bookingAmount,
      totalAmount: activeBookingB.bookingAmount,
      paymentType: 'booking',
      paymentMethod: 'card',
      status: 'completed',
      paymentStatusId: statusByKey['payment:completed']._id,
      provider: 'demo',
      paidAt: now,
      collectedBy: staff._id,
      description: `${DEMO_TAG} thanh toan oto dang trong bai`,
    }),
    upsertPayment({
      transactionId: 'DEMO-TXN-COMPLETED-01',
      bookingId: completedBooking._id,
      sessionId: sessions[3]._id,
      userId: completedBooking.userId,
      amount: completedBooking.bookingAmount,
      totalAmount: completedBooking.bookingAmount,
      paymentType: 'booking',
      paymentMethod: 'wallet',
      status: 'completed',
      paymentStatusId: statusByKey['payment:completed']._id,
      provider: 'demo',
      paidAt: buildDate(-2),
      collectedBy: staff._id,
      description: `${DEMO_TAG} thanh toan xe da ra`,
    }),
  ]);

  await Feedback.create([
    {
      userId: userA._id,
      name: userA.name,
      email: userA.email,
      subject: `${DEMO_TAG} Goi y tang bien chi dan`,
      message: 'Bai xe demo van hanh tot, can them bien chi dan khu B.',
      rating: 4,
      status: 'pending',
    },
    {
      userId: userB._id,
      name: userB.name,
      email: userB.email,
      subject: `${DEMO_TAG} Hai long ve dich vu`,
      message: 'Nhan vien ho tro nhanh, app hien thi vi tri slot ro rang.',
      rating: 5,
      status: 'reviewed',
    },
  ]);

  await Promise.all([
    Slot.findByIdAndUpdate(slotByNumber.A01._id, {
      status: 'occupied',
      statusId: statusByKey['slot:occupied']._id,
      currentBookingId: activeBookingA._id,
      currentSessionId: sessions[0]._id,
      lastOccupiedBy: userC._id,
      lastOccupiedTime: activeBookingA.parkedAt,
    }),
    Slot.findByIdAndUpdate(slotByNumber.B01._id, {
      status: 'occupied',
      statusId: statusByKey['slot:occupied']._id,
      currentBookingId: activeBookingB._id,
      currentSessionId: sessions[1]._id,
      lastOccupiedBy: userA._id,
      lastOccupiedTime: activeBookingB.parkedAt,
    }),
    Slot.findByIdAndUpdate(slotByNumber.A02._id, {
      status: 'occupied',
      statusId: statusByKey['slot:occupied']._id,
      currentBookingId: overstayBooking._id,
      currentSessionId: sessions[2]._id,
      lastOccupiedBy: userB._id,
      lastOccupiedTime: overstayBooking.parkedAt,
    }),
    Slot.findByIdAndUpdate(slotByNumber.A03._id, {
      status: 'reserved',
      statusId: statusByKey['slot:reserved']._id,
      currentBookingId: pendingBookings[0]._id,
    }),
    Slot.findByIdAndUpdate(slotByNumber.B02._id, {
      status: 'reserved',
      statusId: statusByKey['slot:reserved']._id,
      currentBookingId: pendingBookings[1]._id,
    }),
    Device.findByIdAndUpdate(deviceByCode['DEMO-SENSOR-A01']._id, {
      slotId: slotByNumber.A01._id,
    }),
  ]);

  console.log('Staff demo data imported successfully');
  console.table({
    users: 5,
    roles: 3,
    statuses: statusDocs.length,
    parkingLots: 1,
    parkingZones: 3,
    slots: slotDocs.length,
    vehicles: 6,
    accessCards: 4,
    pendingBookings: pendingBookings.length,
    activeSessions: sessions.filter((session) => session.status !== 'completed').length,
    completedSessions: sessions.filter((session) => session.status === 'completed').length,
    devices: 5,
  });
  console.log('Staff login: staff@example.com / staff123');
};

seedStaffDemo()
  .then(() => mongoose.connection.close())
  .catch(async (error) => {
    console.error('Failed to import staff demo data:', error);
    await mongoose.connection.close();
    process.exit(1);
  });
