const mongoose = require('mongoose');

const ParkingLotSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide parking name'],
      trim: true,
    },
    code: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
    },
    address: {
      type: String,
      required: [true, 'Please provide parking address'],
    },
    city: {
      type: String,
      required: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    totalSlots: {
      type: Number,
      required: true,
      min: 1,
    },
    slotsByType: {
      twoWheeler: {
        type: Number,
        default: 0,
      },
      threeWheeler: {
        type: Number,
        default: 0,
      },
      bicycle: {
        type: Number,
        default: 0,
      },
      fourWheeler: {
        type: Number,
        default: 0,
      },
      heavyVehicle: {
        type: Number,
        default: 0,
      },
    },
    hourlyRate: {
      type: Number,
      required: true,
      default: 50,
    },
    ratesByType: {
      twoWheeler: {
        type: Number,
        default: 50,
      },
      threeWheeler: {
        type: Number,
        default: 50,
      },
      bicycle: {
        type: Number,
        default: 50,
      },
      fourWheeler: {
        type: Number,
        default: 50,
      },
      heavyVehicle: {
        type: Number,
        default: 50,
      },
    },
    maxHours: {
      type: Number,
      default: 24,
    },
    overStayFinePerHour: {
      type: Number,
      default: 100,
    },
    openTime: {
      type: String,
      default: '',
    },
    closeTime: {
      type: String,
      default: '',
    },
    contactPhone: {
      type: String,
      default: '',
    },
    statusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Status',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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

// Enable GPS search in MongoDB
ParkingLotSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('ParkingLot', ParkingLotSchema);
