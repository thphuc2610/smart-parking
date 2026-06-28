const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const ParkingLot = require('../models/ParkingLot');
const Slot = require('../models/Slot');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const ParkingSession = require('../models/ParkingSession');
const { BOOKING_STATUS, PAYMENT_STATUS, SLOT_STATUS, ROLE } = require('../constants/appConstants');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {});
    console.log('✅ MongoDB Connected for Premium Seeding');
  } catch (err) {
    console.error('❌ DB Connection Error:', err.message);
    process.exit(1);
  }
};

const clearDB = async () => {
  console.log('🧹 Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    ParkingLot.deleteMany({}),
    Slot.deleteMany({}),
    Booking.deleteMany({}),
    Payment.deleteMany({}),
    ParkingSession.deleteMany({}),
  ]);
};

const createUsers = async () => {
  console.log('👤 Creating premium users...');
  return User.create([
    {
      name: 'Hệ thống Admin',
      email: 'admin@parkingsystem.com',
      phone: '0900000001',
      password: 'adminpassword',
      role: ROLE.ADMIN,
      isVerified: true,
    },
    {
      name: 'Nhân viên Kỹ thuật',
      email: 'staff1@parkingsystem.com',
      phone: '0900000002',
      password: 'staffpassword',
      role: ROLE.STAFF,
      isVerified: true,
    },
    {
      name: 'Khách hàng Thân thiết',
      email: 'user1@example.com',
      phone: '0912345678',
      password: 'userpassword',
      role: ROLE.USER,
      isVerified: true,
    },
    {
      name: 'Nguyễn Văn A',
      email: 'vana@example.com',
      phone: '0987654321',
      password: 'userpassword',
      role: ROLE.USER,
      isVerified: true,
    },
  ]);
};

const createParkingLots = async (adminId) => {
  console.log('🏢 Creating parking lots...');
  const lots = await ParkingLot.create([
    {
      name: 'Trung tâm Thương mại Vincom',
      address: '72 Lê Thánh Tôn, Quận 1',
      city: 'TP. Hồ Chí Minh',
      location: { type: 'Point', coordinates: [106.7018, 10.7781] },
      totalSlots: 100,
      slotsByType: { twoWheeler: 60, fourWheeler: 40 },
      hourlyRate: 20000,
      overStayFinePerHour: 50000,
      createdBy: adminId,
      isActive: true,
    },
    {
      name: 'Tòa nhà Bitexco Financial',
      address: '2 Hải Triều, Quận 1',
      city: 'TP. Hồ Chí Minh',
      location: { type: 'Point', coordinates: [106.7048, 10.7715] },
      totalSlots: 50,
      slotsByType: { twoWheeler: 20, fourWheeler: 30 },
      hourlyRate: 40000,
      overStayFinePerHour: 100000,
      createdBy: adminId,
      isActive: true,
    },
    {
      name: 'Bãi xe Chợ Bến Thành',
      address: 'Lê Lợi, Quận 1',
      city: 'TP. Hồ Chí Minh',
      location: { type: 'Point', coordinates: [106.6984, 10.7725] },
      totalSlots: 200,
      slotsByType: { twoWheeler: 150, fourWheeler: 50 },
      hourlyRate: 10000,
      overStayFinePerHour: 30000,
      createdBy: adminId,
      isActive: true,
    },
  ]);

  for (const lot of lots) {
    const slots = [];
    // 2W slots
    for (let i = 1; i <= lot.slotsByType.twoWheeler; i++) {
      slots.push({ slotNumber: `2W-${i}`, parkingId: lot._id, slotType: 'twoWheeler', status: SLOT_STATUS.AVAILABLE });
    }
    // 4W slots
    for (let i = 1; i <= lot.slotsByType.fourWheeler; i++) {
      slots.push({ slotNumber: `4W-${i}`, parkingId: lot._id, slotType: 'fourWheeler', status: SLOT_STATUS.AVAILABLE });
    }
    await Slot.insertMany(slots);
  }

  return lots;
};

const seedHistory = async (users, lots) => {
  console.log('📈 Seeding 7-day history (approx 150 entries)...');
  const slotsMap = {};
  for (const lot of lots) {
    slotsMap[lot._id] = await Slot.find({ parkingId: lot._id });
  }

  const historyData = [];
  const paymentData = [];
  const now = new Date();

  for (let i = 0; i < 150; i++) {
    const dayOffset = Math.floor(Math.random() * 7); // 0 to 6 days ago
    const hourOffset = Math.floor(Math.random() * 24);
    const date = new Date(now);
    date.setDate(date.getDate() - dayOffset);
    date.setHours(hourOffset, Math.floor(Math.random() * 60));

    const user = users[2 + (i % 2)];
    const lot = lots[i % 3];
    const lotSlots = slotsMap[lot._id];
    const slot = lotSlots[Math.floor(Math.random() * lotSlots.length)];

    const booking = new Booking({
      bookingId: `BK-${Date.now()}-${i}`,
      userId: user._id,
      parkingId: lot._id,
      slotId: slot._id,
      vehicleType: slot.slotType,
      vehicleNumber: `51A-${10000 + i}`,
      startTime: date,
      endTime: new Date(date.getTime() + 2 * 60 * 60 * 1000), // 2 hours
      bookingAmount: lot.hourlyRate * 2,
      paymentStatus: PAYMENT_STATUS.COMPLETED,
      bookingStatus: BOOKING_STATUS.COMPLETED,
      isParked: false,
      createdAt: date,
    });

    const payment = new Payment({
      transactionId: `TXN-${Date.now()}-${i}`,
      bookingId: booking._id,
      userId: user._id,
      amount: booking.bookingAmount,
      paymentType: 'booking',
      paymentMethod: i % 2 === 0 ? 'qr' : 'card',
      status: PAYMENT_STATUS.COMPLETED,
      createdAt: date,
    });

    historyData.push(booking);
    paymentData.push(payment);
  }

  await Booking.insertMany(historyData);
  await Payment.insertMany(paymentData);
  console.log('✅ History seeded successfully');
};

const seedActiveSessions = async (users, lots) => {
  console.log('🚗 Seeding active parking sessions...');
  const lot = lots[0]; // Vincom
  const slots = await Slot.find({ parkingId: lot._id, status: SLOT_STATUS.AVAILABLE }).limit(10);
  
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const user = users[2 + (i % 2)];
    const now = new Date();
    
    const booking = await Booking.create({
      bookingId: `ACT-${Date.now()}-${i}`,
      userId: user._id,
      parkingId: lot._id,
      slotId: slot._id,
      vehicleType: slot.slotType,
      vehicleNumber: `30H-${50000 + i}`,
      startTime: new Date(now.getTime() - 1 * 60 * 60 * 1000), // 1 hour ago
      endTime: new Date(now.getTime() + 1 * 60 * 60 * 1000), // 1 hour later
      bookingAmount: lot.hourlyRate * 2,
      paymentStatus: PAYMENT_STATUS.COMPLETED,
      bookingStatus: BOOKING_STATUS.PARKED,
      isParked: true,
      parkedAt: new Date(now.getTime() - 50 * 60 * 1000),
    });

    await ParkingSession.create({
      parkingId: lot._id,
      slotId: slot._id,
      bookingId: booking._id,
      userId: user._id,
      vehicleNumber: booking.vehicleNumber,
      vehicleType: booking.vehicleType,
      entryTime: booking.parkedAt,
      status: 'active',
      totalAmount: booking.bookingAmount,
    });

    slot.status = SLOT_STATUS.OCCUPIED;
    slot.currentBookingId = booking._id;
    await slot.save();
  }
};

const runSeed = async () => {
  await connectDB();
  await clearDB();
  const users = await createUsers();
  const lots = await createParkingLots(users[0]._id);
  await seedHistory(users, lots);
  await seedActiveSessions(users, lots);
  console.log('✨ PREMIUM SEEDING COMPLETE!');
  process.exit(0);
};

runSeed();
