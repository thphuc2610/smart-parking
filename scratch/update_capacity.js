const mongoose = require('mongoose');
const path = require('path');

// Dynamically building the absolute path to avoid resolution issues
const modelsPath = path.resolve(__dirname, '../smart-parking-system-backend/src/models');
const ParkingLot = require(path.join(modelsPath, 'ParkingLot'));

async function updateCapacity() {
  try {
    await mongoose.connect('mongodb://localhost:27017/smart-parking-system');
    console.log('Connected to MongoDB');
    
    const result = await ParkingLot.updateMany({}, { 
      $set: { 
        totalSlots: 5000, 
        'slotsByType.twoWheeler': 3500, 
        'slotsByType.bicycle': 0, 
        'slotsByType.fourWheeler': 1500 
      } 
    });
    
    console.log(`Updated ${result.modifiedCount} parking lots capacity to 5000 (3500 Moto/Bike, 1500 Car)`);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

updateCapacity();
