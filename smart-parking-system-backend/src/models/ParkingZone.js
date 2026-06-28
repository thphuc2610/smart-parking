const mongoose = require('mongoose');

const ParkingZoneSchema = new mongoose.Schema(
  {
    parkingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingLot',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    floor: {
      type: Number,
      default: 1,
    },
    zoneType: {
      type: String,
      enum: ['normal', 'vip', 'disabled', 'staff', 'monthly'],
      default: 'normal',
    },
    totalSlots: {
      type: Number,
      default: 0,
    },
    availableSlots: {
      type: Number,
      default: 0,
    },
    statusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Status',
      default: null,
    },
    sortOrder: {
      type: Number,
      default: 0,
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
  { timestamps: true },
);

ParkingZoneSchema.index({ parkingId: 1, code: 1 }, { unique: true });
ParkingZoneSchema.index({ statusId: 1 });

module.exports = mongoose.model('ParkingZone', ParkingZoneSchema);
