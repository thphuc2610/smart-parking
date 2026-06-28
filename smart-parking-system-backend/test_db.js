const mongoose = require('mongoose');
const User = require('./src/models/User');
const ParkingSession = require('./src/models/ParkingSession');

async function test() {
  await mongoose.connect('mongodb://localhost:27017/smart-parking');
  
  const staffs = await User.find({ role: { $in: ['staff', 'admin'] } });
  console.log('Staff users:', staffs.map(s => ({ id: s._id, name: s.name, fullName: s.fullName })));
  
  const sessions = await ParkingSession.find().sort({ entryTime: -1 }).limit(5)
    .populate('entryVerifiedBy')
    .populate('exitVerifiedBy');
  console.log('Recent sessions:', sessions.map(s => ({ 
    id: s._id, 
    entryStaff: s.entryVerifiedBy ? s.entryVerifiedBy.name : null,
    exitStaff: s.exitVerifiedBy ? s.exitVerifiedBy.name : null
  })));
  
  mongoose.disconnect();
}
test().catch(console.error);
