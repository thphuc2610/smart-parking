const mongoose = require('mongoose');

const HikvisionEventSchema = new mongoose.Schema(
  {
    parkingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingLot',
      default: null,
    },
    deviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Device',
      default: null,
    },
    cameraId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Device',
      default: null,
    },
    eventType: {
      type: String,
      default: 'ANPR',
      trim: true,
    },
    eventState: {
      type: String,
      default: 'active',
      trim: true,
    },
    plateNumber: {
      type: String,
      default: '',
      trim: true,
      uppercase: true,
    },
    laneNo: {
      type: Number,
      default: null,
    },
    entranceNo: {
      type: Number,
      default: null,
    },
    direction: {
      type: String,
      default: '',
      trim: true,
    },
    confidenceLevel: {
      type: Number,
      default: null,
    },
    plateType: {
      type: String,
      default: '',
      trim: true,
    },
    plateColor: {
      type: String,
      default: '',
      trim: true,
    },
    detectType: {
      type: Number,
      default: null,
    },
    alarmDataType: {
      type: Number,
      default: null,
    },
    barrierGateCtrlType: {
      type: Number,
      default: null,
    },
    snapshotUrl: {
      type: String,
      default: '',
      trim: true,
    },
    plateCropUrl: {
      type: String,
      default: '',
      trim: true,
    },
    matchedBookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    matchedSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingSession',
      default: null,
    },
    reviewStatus: {
      type: String,
      default: 'pending',
      trim: true,
    },
    source: {
      type: String,
      default: 'hikvision',
      trim: true,
    },
    rawPayload: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    brand: {
      type: String,
      default: '',
      trim: true,
    },
    color: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

HikvisionEventSchema.index({ parkingId: 1, createdAt: -1 });
HikvisionEventSchema.index({ plateNumber: 1, createdAt: -1 });
HikvisionEventSchema.index({ eventType: 1, createdAt: -1 });

module.exports = mongoose.model('HikvisionEvent', HikvisionEventSchema);
