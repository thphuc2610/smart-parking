const Parking = require("../models/ParkingLot");
const Slot = require("../models/Slot");

const VEHICLE_TYPES = ['twoWheeler', 'threeWheeler', 'bicycle', 'fourWheeler', 'heavyVehicle'];

const SLOT_PREFIXES = {
  twoWheeler: '2W',
  threeWheeler: '3W',
  bicycle: 'BC',
  fourWheeler: '4W',
  heavyVehicle: 'HV',
};

const DISPLAY_GROUPS = {
  car: ['fourWheeler', 'heavyVehicle'],
  motorbike: ['twoWheeler', 'threeWheeler'],
  bicycle: ['bicycle'],
};

const DISPLAY_GROUP_LABELS = {
  car: 'Ô tô',
  motorbike: 'Xe máy',
  bicycle: 'Xe đạp',
};

const getDisplayGroup = (slotType) => {
  if (slotType === 'fourWheeler' || slotType === 'heavyVehicle') return 'car';
  if (slotType === 'bicycle') return 'bicycle';
  return 'motorbike';
};

const buildDefaultSlotCounts = (totalSlots) => {
  const twoWheeler = Math.floor(totalSlots * 0.3);
  const threeWheeler = Math.floor(totalSlots * 0.1);
  const bicycle = Math.floor(totalSlots * 0.05);
  const fourWheeler = Math.floor(totalSlots * 0.4);

  return {
    twoWheeler,
    threeWheeler,
    bicycle,
    fourWheeler,
    heavyVehicle: totalSlots - twoWheeler - threeWheeler - bicycle - fourWheeler,
  };
};

const normalizeSlotCounts = (totalSlots, slotsByType = {}) => {
  const counts = VEHICLE_TYPES.reduce((acc, type) => {
    const value = Number(slotsByType[type]);
    acc[type] = Number.isInteger(value) && value >= 0 ? value : 0;
    return acc;
  }, {});

  const providedTotal = VEHICLE_TYPES.reduce((sum, type) => sum + counts[type], 0);

  if (providedTotal === 0) {
    return buildDefaultSlotCounts(totalSlots);
  }

  if (providedTotal !== totalSlots) {
    counts.fourWheeler += totalSlots - providedTotal;
  }

  return counts;
};

const buildSlotsForParking = (parkingId, slotsByType) => {
  const slots = [];

  for (const type of VEHICLE_TYPES) {
    for (let i = 1; i <= slotsByType[type]; i++) {
      slots.push({
        slotNumber: `${SLOT_PREFIXES[type]}-${i}`,
        parkingId,
        slotType: type,
        status: 'available',
        isActive: true,
      });
    }
  }

  return slots;
};

const emptySlotSummary = () => ({
  total: 0,
  available: 0,
  occupied: 0,
  reserved: 0,
  maintenance: 0,
});

const buildSlotSummary = (slots) =>
  slots.reduce((acc, slot) => {
    acc.total += 1;
    if (acc[slot.status] !== undefined) {
      acc[slot.status] += 1;
    }
    return acc;
  }, emptySlotSummary());

exports.createParking = async (req, res) => {
  try {
    const {
      name,
      address,
      city,
      latitude,
      longitude,
      totalSlots,
      hourlyRate,
      ratesByType,
      slotsByType,
      maxHours,
      overStayFinePerHour,
    } = req.body;

    const parsedLatitude = Number(latitude);
    const parsedLongitude = Number(longitude);
    const parsedTotalSlots = Number(totalSlots);

    if (!name || !address || !city || !Number.isFinite(parsedLatitude) || !Number.isFinite(parsedLongitude) || !Number.isInteger(parsedTotalSlots) || parsedTotalSlots <= 0) {
      return res.status(400).json({
        success: false,
        message: "Name, address, city, valid latitude, valid longitude and totalSlots are required",
      });
    }

    const normalizedSlotsByType = normalizeSlotCounts(parsedTotalSlots, slotsByType);

    const parking = await Parking.create({
      name,
      address,
      city,
      totalSlots: parsedTotalSlots,
      slotsByType: normalizedSlotsByType,
      location: {
        type: "Point",
        coordinates: [parsedLongitude, parsedLatitude],
      },
      createdBy: req.user?.userId,
      hourlyRate: hourlyRate || 50,
      ratesByType: ratesByType || undefined,
      maxHours: maxHours || undefined,
      overStayFinePerHour: overStayFinePerHour || undefined,
    });

    const slots = buildSlotsForParking(parking._id, normalizedSlotsByType);
    await Slot.insertMany(slots);

    return res.status(201).json({
      success: true,
      message: "Parking created successfully",
      parking,
      slotsCreated: slots.length,
    });
  } catch (error) {
    console.error("CREATE PARKING ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.getNearbyParking = async (req, res) => {
  try {
    let { latitude, longitude, lat, lon, radius } = req.query;

    latitude = Number(latitude ?? lat);
    longitude = Number(longitude ?? lon);
    radius = Number(radius) || 5;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return res.status(400).json({
        success: false,
        message: "Valid latitude & longitude required",
      });
    }

    const parkings = await Parking.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
          distanceField: "distance",
          maxDistance: radius * 1000,
          spherical: true,
          query: { isActive: true },
        },
      },
      {
        $addFields: {
          distanceInKM: {
            $round: [{ $divide: ["$distance", 1000] }, 2],
          },
        },
      },
      {
        $sort: { distance: 1 },
      },
      {
        $limit: 50,
      },
    ]);

    return res.json({
      success: true,
      count: parkings.length,
      data: parkings,
    });
  } catch (error) {
    console.error("NEARBY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.getSlotsByParking = async (req, res) => {
  try {
    const parking = await Parking.findById(req.params.id);
    if (!parking) {
      return res.status(404).json({
        success: false,
        message: "Parking not found",
      });
    }

    const slots = await Slot.find({ parkingId: req.params.id }).sort({ slotNumber: 1 });

    const availableSlots = slots.filter((s) => s.status === 'available').length;
    const occupiedSlots = slots.length - availableSlots;

    return res.json({
      success: true,
      data: {
        parkingName: parking.name,
        totalSlots: slots.length,
        availableSlots,
        occupiedSlots,
        slots,
      },
    });
  } catch (error) {
    console.error("GET SLOTS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.getSlotsByType = async (req, res) => {
  try {
    const { slotType, status } = req.query;
    const parking = await Parking.findById(req.params.id).lean();

    if (!parking) {
      return res.status(404).json({
        success: false,
        message: "Parking not found",
      });
    }

    const query = { parkingId: req.params.id };
    if (slotType && DISPLAY_GROUPS[slotType]) {
      query.slotType = { $in: DISPLAY_GROUPS[slotType] };
    } else if (slotType) {
      query.slotType = slotType;
    }
    if (status) query.status = status;

    const slots = await Slot.find(query)
      .sort({ slotType: 1, slotNumber: 1 })
      .lean();

    const summaryByType = Object.keys(DISPLAY_GROUPS).reduce((acc, group) => {
      const groupSlots = slots.filter((slot) => getDisplayGroup(slot.slotType) === group);
      acc[group] = {
        label: DISPLAY_GROUP_LABELS[group],
        ...buildSlotSummary(groupSlots),
      };
      return acc;
    }, {});

    const summary = slotType && summaryByType[slotType]
      ? summaryByType[slotType]
      : buildSlotSummary(slots);

    return res.json({
      success: true,
      data: {
        parkingId: parking._id,
        parkingName: parking.name,
        slotType: slotType || "all",
        status: status || "all",
        summary,
        summaryByType,
        slots,
      },
    });
  } catch (error) {
    console.error("GET SLOTS BY TYPE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.updateSlotStatus = async (req, res) => {
  try {
    const { status, reason = '' } = req.body;
    const parking = await Parking.findById(req.params.id).select('_id name').lean();

    if (!parking) {
      return res.status(404).json({
        success: false,
        message: "Parking not found",
      });
    }

    const slot = await Slot.findOne({
      _id: req.params.slotId,
      parkingId: req.params.id,
    });

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: "Slot not found",
      });
    }

    if (status === 'available') {
      slot.currentBookingId = null;
      slot.currentSessionId = null;
    }

    slot.status = status;
    slot.statusReason = reason;
    slot.statusUpdatedAt = new Date();
    slot.statusUpdatedBy = req.user?.userId || null;
    slot.updatedBy = req.user?.userId || null;

    await slot.save();

    return res.json({
      success: true,
      message: "Slot status updated",
      data: {
        parkingId: parking._id,
        parkingName: parking.name,
        slot,
      },
    });
  } catch (error) {
    console.error("UPDATE SLOT STATUS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.getAllParking = async (req, res) => {
  try {
    const { city } = req.query;
    const query = city ? { city, isActive: true } : { isActive: true };

    const parkings = await Parking.find(query).sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: parkings.length,
      data: parkings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.getParkingDetails = async (req, res) => {
  try {
    const parking = await Parking.findById(req.params.parkingId);

    if (!parking) {
      return res.status(404).json({
        success: false,
        message: "Parking not found",
      });
    }

    const slots = await Slot.find({ parkingId: parking._id });
    const availableSlots = slots.filter((s) => s.status === 'available').length;

    return res.json({
      success: true,
      parking,
      totalSlots: slots.length,
      availableSlots,
      occupiedSlots: slots.length - availableSlots,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.updateParking = async (req, res) => {
  try {
    const parking = await Parking.findById(req.params.parkingId);

    if (!parking) {
      return res.status(404).json({
        success: false,
        message: "Parking not found",
      });
    }

    const {
      name,
      address,
      city,
      hourlyRate,
      ratesByType,
      maxHours,
      overStayFinePerHour,
      isActive,
    } = req.body;

    if (name) parking.name = name;
    if (address) parking.address = address;
    if (city) parking.city = city;
    if (hourlyRate) parking.hourlyRate = hourlyRate;
    if (ratesByType) parking.ratesByType = ratesByType;
    if (maxHours) parking.maxHours = maxHours;
    if (overStayFinePerHour) parking.overStayFinePerHour = overStayFinePerHour;
    if (typeof isActive === 'boolean') parking.isActive = isActive;

    await parking.save();

    return res.json({
      success: true,
      message: "Parking updated",
      parking,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.getParkingStats = async (req, res) => {
  try {
    const parking = await Parking.findById(req.params.parkingId);

    if (!parking) {
      return res.status(404).json({
        success: false,
        message: "Parking not found",
      });
    }

    const slots = await Slot.find({ parkingId: parking._id });
    const availableSlots = slots.filter((s) => s.status === 'available').length;

    return res.json({
      success: true,
      data: {
        totalSlots: slots.length,
        availableSlots,
        occupiedSlots: slots.length - availableSlots,
        parkingName: parking.name,
        address: parking.address,
      },
    });
  } catch (error) {
    console.error("STATS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};
