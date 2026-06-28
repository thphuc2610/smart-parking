const mongoose = require('mongoose');
const Booking = require('./src/models/Booking');
const User = require('./src/models/User');
const ParkingLot = require('./src/models/ParkingLot');
const Slot = require('./src/models/Slot');
const dotenv = require('dotenv');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/parking_system';

const vehicleTypes = ['fourWheeler', 'twoWheeler'];
const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomPlate = () => `51${['F','G','H','K'][Math.floor(Math.random()*4)]}-${Math.floor(10000 + Math.random() * 90000)}`;

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to DB');

    const users = await User.find({ role: 'user' });
    if (!users.length) throw new Error('No users found');

    const lots = await ParkingLot.find();
    if (!lots.length) throw new Error('No parking lots found');

    const slots = await Slot.find({ parkingId: lots[0]._id });
    if (!slots.length) throw new Error('No slots found in first lot');

    const bookingsToInsert = [];
    
    // Determine the current month to spread some data
    const now = new Date();
    
    for (let i = 0; i < 25; i++) {
      const u = randomItem(users);
      const l = randomItem(lots);
      // Fetch a slot for this lot just in case, but for mock data we can just pick random slots
      const s = randomItem(slots);

      const isThisMonth = Math.random() > 0.3; // 70% chance to be in current month
      const start = new Date();
      if (!isThisMonth) {
        start.setMonth(start.getMonth() - Math.floor(Math.random() * 3) - 1);
      } else {
        start.setDate(Math.floor(Math.random() * 28) + 1);
      }
      
      const end = new Date(start);
      end.setHours(start.getHours() + Math.floor(Math.random() * 5) + 1);

      const status = randomItem(statuses);

      bookingsToInsert.push({
        bookingId: 'BK-' + Date.now() + i,
        userId: u._id,
        parkingId: l._id,
        slotId: s._id,
        vehicleType: randomItem(vehicleTypes),
        vehicleNumber: randomPlate(),
        startTime: start,
        endTime: end,
        bookingAmount: Math.floor(20 + Math.random() * 50) * 1000,
        bookingStatus: status,
        paymentStatus: status === 'completed' ? 'completed' : (status === 'cancelled' ? 'failed' : 'pending')
      });
    }

    await Booking.insertMany(bookingsToInsert);
    console.log(`Inserted 25 mock bookings successfully.`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();
