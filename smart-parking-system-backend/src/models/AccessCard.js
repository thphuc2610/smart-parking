const mongoose = require('mongoose');

const AccessCardSchema = new mongoose.Schema(
  {
    cardCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    cardType: {
      type: String,
      enum: ['rfid', 'monthly', 'visitor'],
      default: 'rfid',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    parkingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingLot',
      required: true,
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
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    expiredAt: {
      type: Date,
      default: null,
    },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    returnedAt: {
      type: Date,
      default: null,
    },
    depositAmount: {
      type: Number,
      default: 0,
    },
    statusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Status',
      default: null,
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

AccessCardSchema.index({ userId: 1 });
AccessCardSchema.index({ vehicleId: 1 });
AccessCardSchema.index({ statusId: 1 });

module.exports = mongoose.model('AccessCard', AccessCardSchema);
