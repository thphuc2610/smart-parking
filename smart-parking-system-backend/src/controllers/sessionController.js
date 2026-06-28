const mongoose = require('mongoose');
const ParkingSession = require('../models/ParkingSession');

exports.getActiveSessions = async (req, res) => {
  try {
    const { parkingId, page = 1, limit = 20 } = req.query;

    const query = { status: { $in: ['active', 'overstay'] } };
    if (parkingId && mongoose.Types.ObjectId.isValid(parkingId)) {
      query.parkingId = parkingId;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const sessions = await ParkingSession.find(query)
      .populate('userId', 'name phone email')
      .populate('bookingId')
      .populate('slotId', 'slotNumber slotType')
      .populate('parkingId', 'name address')
      .sort({ entryTime: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ParkingSession.countDocuments(query);

    return res.status(200).json({
      success: true,
      count: sessions.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      data: sessions,
    });
  } catch (error) {
    console.error('Get active sessions error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getSessionById = async (req, res) => {
  try {
    const session = await ParkingSession.findById(req.params.sessionId)
      .populate('userId', 'name phone email')
      .populate('bookingId')
      .populate('slotId', 'slotNumber slotType')
      .populate('parkingId', 'name address');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Parking session not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error('Get session details error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};
