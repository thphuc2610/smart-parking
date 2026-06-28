const mongoose = require('mongoose');

const SlotSchema = new mongoose.Schema(
  {
    slotNumber: {
      type: String,
      required: [true, 'Please provide slot number'],
    },
    parkingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingLot',
      required: true,
    },
    zoneId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingZone',
      default: null,
    },
    code: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    slotType: {
      type: String,
      enum: ['twoWheeler', 'threeWheeler', 'bicycle', 'fourWheeler', 'heavyVehicle'],
      required: true,
    },
    status: {
      type: String,
      enum: ['available', 'occupied', 'reserved', 'maintenance'],
      default: 'available',
    },
    statusReason: {
      type: String,
      trim: true,
      default: '',
    },
    statusUpdatedAt: {
      type: Date,
      default: null,
    },
    statusUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    currentBookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    currentSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingSession',
      default: null,
    },
    sensorDeviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Device',
      default: null,
    },
    statusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Status',
      default: null,
    },
    slotSource: {
      type: String,
      enum: ['manual', 'system', 'sensor'],
      default: 'manual',
    },
    lastOccupiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    lastOccupiedTime: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound index for parking and slot number
SlotSchema.index({ parkingId: 1, slotNumber: 1 }, { unique: true });

module.exports = mongoose.model('Slot', SlotSchema);
