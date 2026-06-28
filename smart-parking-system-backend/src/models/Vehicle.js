const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vehicleType: {
      type: String,
      enum: ['twoWheeler', 'threeWheeler', 'fourWheeler', 'heavyVehicle', 'bicycle'],
      required: true,
    },
    vehicleNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    brand: {
      type: String,
      default: '',
    },
    model: {
      type: String,
      default: '',
    },
    color: {
      type: String,
      default: '',
    },
    statusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Status',
      default: null,
    },
    identificationMethod: {
      type: String,
      enum: ['plate', 'rfid', 'manual', 'qr'],
      default: 'plate',
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: '',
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

VehicleSchema.index({ userId: 1, vehicleNumber: 1 }, { unique: true });
VehicleSchema.index({ vehicleNumber: 1 });
VehicleSchema.index({ statusId: 1 });

module.exports = mongoose.model('Vehicle', VehicleSchema);
