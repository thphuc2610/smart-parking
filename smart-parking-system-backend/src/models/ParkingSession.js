const mongoose = require('mongoose');

const ParkingSessionSchema = new mongoose.Schema(
  {
    sessionCode: {
      type: String,
      unique: true,
      default: () => `PS-${Date.now()}`,
    },
    parkingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingLot',
      required: true,
    },
    slotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Slot',
      required: true,
    },
    zoneId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingZone',
      default: null,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
    },
    accessCardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AccessCard',
      default: null,
    },
    vehicleNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    vehicleType: {
      type: String,
      enum: ['twoWheeler', 'threeWheeler', 'bicycle', 'fourWheeler', 'heavyVehicle'],
      required: true,
    },
    entryTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    expectedExitTime: {
      type: Date,
      default: null,
    },
    exitTime: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'overstay', 'cancelled'],
      default: 'active',
    },
    statusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Status',
      default: null,
    },
    entryMethod: {
      type: String,
      enum: ['booking', 'walkin', 'staff', 'device'],
      default: 'booking',
    },
    entryVerifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    entryDeviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Device',
      default: null,
    },
    exitVerifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    exitDeviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Device',
      default: null,
    },
    entryImageUrl: {
      type: String,
      default: null,
    },
    exitImageUrl: {
      type: String,
      default: null,
    },
    snapshotUrl: {
      type: String,
      default: null,
    },
    plateCropUrl: {
      type: String,
      default: null,
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    fineAmount: {
      type: Number,
      default: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    paymentStatusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Status',
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
    brand: {
      type: String,
      default: '',
    },
    color: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

ParkingSessionSchema.index({ parkingId: 1, status: 1 });
ParkingSessionSchema.index({ bookingId: 1, status: 1 });
ParkingSessionSchema.index({ vehicleNumber: 1, status: 1 });

module.exports = mongoose.model('ParkingSession', ParkingSessionSchema);
