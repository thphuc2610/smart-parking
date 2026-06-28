const mongoose = require('mongoose');

const DeviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    type: {
      type: String,
      enum: ['camera', 'led', 'barrier', 'sensor'],
      required: true,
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
    slotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Slot',
      default: null,
    },
    locationLabel: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['online', 'offline', 'maintenance', 'error'],
      default: 'offline',
    },
    statusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Status',
      default: null,
    },
    ipAddress: {
      type: String,
      default: '',
    },
    lastSeenAt: {
      type: Date,
      default: null,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    testSeatAt: {
      type: Date,
      default: null,
    },
    lastSeen: {
      type: Date,
      default: null,
    },
    config: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

DeviceSchema.index({ parkingId: 1, type: 1 });
DeviceSchema.index({ status: 1 });

module.exports = mongoose.model('Device', DeviceSchema);
