
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../smart-parking-system-backend/.env') });

const Device = require('../smart-parking-system-backend/src/models/Device');

async function checkDevices() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-parking');
    console.log('Connected to MongoDB');
    const devices = await Device.find({ type: 'camera' });
    console.log('Camera Devices:');
    devices.forEach(d => {
      console.log(`- ID: ${d._id}, Name: ${d.name}, IP: ${d.ipAddress}, Status: ${d.status}`);
      console.log(`  Config: ${JSON.stringify(d.config)}`);
    });
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkDevices();
