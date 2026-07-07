const Booking = require('../../models/Booking');
const Device = require('../../models/Device');
const HikvisionEvent = require('../../models/HikvisionEvent');
const ParkingSession = require('../../models/ParkingSession');
const { simulateDeviceCommand } = require('../devices/deviceCommandService');
const { normalizeRawHikvisionEvent } = require('./hikvisionEventParser');

const normalizeText = (value) => String(value || '').trim();

const normalizePlate = (value) =>
  normalizeText(value)
    .replace(/\s+/g, '')
    .toUpperCase();

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const firstDefined = (...values) =>
  values.find((value) => value !== undefined && value !== null && value !== '');

const readNested = (source, path) =>
  path.reduce((current, key) => (current && current[key] !== undefined ? current[key] : undefined), source);

const extractAnprNode = (payload = {}) =>
  payload.ANPR ||
  payload.anpr ||
  payload.event?.ANPR ||
  payload.event?.anpr ||
  payload.rawPayload?.ANPR ||
  payload;

const extractPictureUrl = (source = {}, anpr = {}) =>
  normalizeText(
    firstDefined(
      readNested(source, ['snapshotUrl']),
      readNested(source, ['snapshotURL']),
      readNested(source, ['pictureURL']),
      readNested(source, ['pictureUrl']),
      readNested(source, ['imageUrl']),
      readNested(source, ['imageURL']),
      readNested(source, ['plateCropUrl']),
      readNested(source, ['plateCropURL']),
      readNested(source, ['pictureInfoList', 0, 'pictureURL']),
      readNested(source, ['pictureInfoList', 0, 'pictureUrl']),
      readNested(source, ['pictureInfoList', 0, 'URL']),
      readNested(source, ['picInfo', 0, 'pictureURL']),
      readNested(source, ['picInfo', 0, 'pictureUrl']),
      readNested(source, ['picInfo', 0, 'URL']),
      readNested(anpr, ['pictureURL']),
      readNested(anpr, ['pictureUrl']),
      readNested(anpr, ['snapshotUrl']),
      readNested(anpr, ['plateCropUrl']),
    ),
  );

const normalizeEventPayload = (payload = {}) => {
  if (typeof payload === 'string' || typeof payload.rawPayload === 'string') {
    const normalizedRaw = normalizeRawHikvisionEvent(payload.rawPayload || payload, {
      _id: payload.deviceId || payload.cameraId || null,
      parkingId: payload.parkingId || null,
      config: {},
    }, { direction: payload.direction || 'in' });
    if (normalizedRaw) {
      payload = normalizedRaw;
    }
  }

  const source = payload.event || payload.data || payload;
  const anpr = extractAnprNode(source);

  const plateNumber = normalizePlate(
    firstDefined(
      readNested(anpr, ['licensePlate']),
      readNested(source, ['licensePlate']),
      readNested(payload, ['licensePlate']),
      readNested(source, ['vehicleNumber']),
      readNested(anpr, ['vehicleNumber']),
      readNested(anpr, ['plateNumber']),
    ),
  );

  const eventTime = firstDefined(
    readNested(source, ['dateTime']),
    readNested(anpr, ['dateTime']),
    readNested(source, ['capturedAt']),
    readNested(payload, ['capturedAt']),
    new Date().toISOString(),
  );

  return {
    parkingId: firstDefined(
      payload.parkingId,
      source.parkingId,
      source.parking_id,
      anpr.parkingId,
      null,
    ),
    deviceId: firstDefined(payload.deviceId, source.deviceId, source.cameraId, null),
    cameraId: firstDefined(payload.cameraId, source.cameraId, null),
    eventType: normalizeText(firstDefined(source.eventType, payload.eventType, 'ANPR')),
    eventState: normalizeText(firstDefined(source.eventState, payload.eventState, 'active')),
    plateNumber,
    laneNo: toNumber(firstDefined(anpr.line, source.line, payload.laneNo)),
    entranceNo: toNumber(firstDefined(source.entranceNo, payload.entranceNo)),
    direction: normalizeText(firstDefined(anpr.direction, source.direction)),
    confidenceLevel: toNumber(firstDefined(anpr.confidenceLevel, source.confidenceLevel)),
    plateType: normalizeText(firstDefined(anpr.plateType, source.plateType)),
    plateColor: normalizeText(firstDefined(anpr.plateColor, source.plateColor)),
    detectType: toNumber(firstDefined(anpr.detectType, source.detectType)),
    alarmDataType: toNumber(firstDefined(anpr.alarmDataType, source.alarmDataType)),
    barrierGateCtrlType: toNumber(firstDefined(anpr.barrierGateCtrlType, source.barrierGateCtrlType)),
    snapshotUrl: extractPictureUrl(source, anpr),
    plateCropUrl: normalizeText(
      firstDefined(
        payload.plateCropUrl,
        source.plateCropUrl,
        readNested(anpr, ['plateCropUrl']),
      ),
    ),
    capturedAt: eventTime,
    rawPayload: payload,
    brand: normalizeText(firstDefined(anpr.brand, source.brand, payload.brand)),
    color: normalizeText(firstDefined(anpr.color, source.color, payload.color)),
  };
};

const resolveDeviceCameraContext = async ({ deviceId, parkingId = null } = {}) => {
  const device = await Device.findById(deviceId).populate('parkingId', 'name address');

  if (!device) {
    return {
      success: false,
      status: 404,
      message: 'Camera device not found',
    };
  }

  const deviceConfig = device.config || {};
  const hikvisionConfig = deviceConfig.hikvision || device.metadata?.hikvision || {};
  const snapshotUrl =
    normalizeText(
      firstDefined(
        hikvisionConfig.snapshotUrl,
        hikvisionConfig.pictureByUrlUrl,
        device.metadata?.snapshotUrl,
        device.metadata?.pictureUrl,
        device.metadata?.imageUrl,
        device.config?.snapshotUrl,
      ),
    ) || '';
  const liveStreamUrl =
    normalizeText(
      firstDefined(
        hikvisionConfig.liveStreamUrl,
        hikvisionConfig.streamUrl,
        device.metadata?.streamUrl,
        device.config?.streamUrl,
      ),
    ) || '';

  return {
    success: true,
    data: {
      device,
      parkingId: parkingId || device.parkingId?._id || device.parkingId || null,
      snapshotUrl,
      liveStreamUrl,
      pictureByUrlUrl: normalizeText(hikvisionConfig.pictureByUrlUrl || ''),
      channelId: firstDefined(hikvisionConfig.channelId, device.config?.channelId, null),
      username: normalizeText(hikvisionConfig.username || ''),
      hasSnapshot: Boolean(snapshotUrl),
      hasLiveStream: Boolean(liveStreamUrl),
      capabilities: {
        supportPictureByUrl: Boolean(hikvisionConfig.supportPictureByUrl),
        supportLiveStream: Boolean(hikvisionConfig.supportLiveStream),
      },
    },
  };
};

const isInboundDirection = (value) => {
  const direction = normalizeText(value).toLowerCase();
  return !direction || direction === 'in' || direction === 'entry' || direction === 'vao' || direction === 'vào';
};

const isUnknownPlate = (plateNumber) => normalizePlate(plateNumber).startsWith('UNKNOWN');

const mapAiVehicleType = (value) => {
  const type = normalizeText(value).toLowerCase();
  if (['car', 'bus', 'truck', 'fourwheeler', 'heavyvehicle'].includes(type)) return 'fourWheeler';
  if (['motorcycle', 'motorbike', 'twowheeler', 'scooter'].includes(type)) return 'twoWheeler';
  if (['bicycle', 'bike'].includes(type)) return 'bicycle';
  return 'fourWheeler';
};
const findMatchByPlate = async ({ parkingId, plateNumber }) => {
  if (!plateNumber) {
    return { matchedBookingId: null, matchedSessionId: null, reviewStatus: 'pending' };
  }

  const sessionQuery = {
    vehicleNumber: plateNumber,
    status: { $in: ['active', 'overstay'] },
  };

  if (parkingId) {
    sessionQuery.parkingId = parkingId;
  }

  const matchedSession = await ParkingSession.findOne(sessionQuery).sort({ entryTime: -1 });

  if (matchedSession) {
    return {
      matchedBookingId: matchedSession.bookingId || null,
      matchedSessionId: matchedSession._id,
      reviewStatus: 'matched',
    };
  }

  const bookingQuery = {
    vehicleNumber: plateNumber,
    paymentStatus: 'completed',
    bookingStatus: { $in: ['confirmed', 'parked'] },
  };

  if (parkingId) {
    bookingQuery.parkingId = parkingId;
  }

  const matchedBooking = await Booking.findOne(bookingQuery).sort({ createdAt: -1 });

  if (matchedBooking) {
    return {
      matchedBookingId: matchedBooking._id,
      matchedSessionId: null,
      reviewStatus: 'matched',
    };
  }

  return {
    matchedBookingId: null,
    matchedSessionId: null,
    reviewStatus: 'manual_review',
  };
};

const persistEvent = async (payload = {}, actorId = null) => {
  const normalized = normalizeEventPayload(payload);

  let parkingId = normalized.parkingId;
  let device = null;

  if (normalized.deviceId) {
    device = await Device.findById(normalized.deviceId).populate('parkingId', 'name address');
    if (device) {
      parkingId = parkingId || device.parkingId?._id || device.parkingId;
    }
  }

  const matchInfo = await findMatchByPlate({
    parkingId,
    plateNumber: normalized.plateNumber,
  });

  if (
    normalized.plateNumber &&
    !isUnknownPlate(normalized.plateNumber) &&
    isInboundDirection(normalized.direction) &&
    matchInfo.matchedSessionId
  ) {
    return {
      skipped: true,
      reason: 'duplicate_active_plate',
      matchedSessionId: matchInfo.matchedSessionId,
      plateNumber: normalized.plateNumber,
    };
  }

  if (
    isUnknownPlate(normalized.plateNumber) &&
    isInboundDirection(normalized.direction) &&
    normalized.deviceId
  ) {
    const recentUnknown = await ParkingSession.findOne({
      entryDeviceId: normalized.deviceId,
      vehicleNumber: /^UNKNOWN-/,
      status: { $in: ['active', 'overstay'] },
      entryTime: { $gte: new Date(Date.now() - 60 * 1000) },
    }).select('_id vehicleNumber');

    if (recentUnknown) {
      return {
        skipped: true,
        reason: 'duplicate_recent_unknown',
        matchedSessionId: recentUnknown._id,
        plateNumber: recentUnknown.vehicleNumber,
      };
    }
  }

  const event = await HikvisionEvent.create({
    parkingId: parkingId || null,
    deviceId: device?._id || normalized.deviceId || null,
    cameraId: normalized.cameraId || device?._id || null,
    eventType: normalized.eventType || 'ANPR',
    eventState: normalized.eventState || 'active',
    plateNumber: normalized.plateNumber,
    laneNo: normalized.laneNo,
    entranceNo: normalized.entranceNo,
    direction: normalized.direction,
    confidenceLevel: normalized.confidenceLevel,
    plateType: normalized.plateType,
    plateColor: normalized.plateColor,
    detectType: normalized.detectType,
    alarmDataType: normalized.alarmDataType,
    barrierGateCtrlType: normalized.barrierGateCtrlType,
    snapshotUrl: normalized.snapshotUrl,
    plateCropUrl: normalized.plateCropUrl,
    matchedBookingId: matchInfo.matchedBookingId,
    matchedSessionId: matchInfo.matchedSessionId,
    reviewStatus: matchInfo.reviewStatus,
    source: payload.source || 'hikvision',
    rawPayload: normalized.rawPayload,
    brand: normalized.brand,
    color: normalized.color,
    notes: normalized.plateNumber
      ? `${payload.detectionStatus === 'manual_review' ? 'manual_review' : 'plate'}:${normalized.plateNumber}`
      : 'hikvision event received',
  });

  // Cáº­p nháº­t thÃ´ng tin hÃ¬nh áº£nh vÃ o Session hoáº·c Booking náº¿u khá»›p
  if (matchInfo.matchedSessionId) {
    const updateData = { plateCropUrl: normalized.plateCropUrl };
    if (normalized.direction === 'out' || normalized.eventType === 'EXIT') {
      updateData.exitImageUrl = normalized.snapshotUrl;
      if (actorId) updateData.exitVerifiedBy = actorId;
    } else {
      updateData.entryImageUrl = normalized.snapshotUrl;
      if (normalized.brand) updateData.brand = normalized.brand;
      if (normalized.color) updateData.color = normalized.color;
      if (actorId) updateData.entryVerifiedBy = actorId;
    }
    await ParkingSession.findByIdAndUpdate(matchInfo.matchedSessionId, { $set: updateData });
  } else if (matchInfo.matchedBookingId) {
    await Booking.findByIdAndUpdate(matchInfo.matchedBookingId, {
      $set: { plateCropUrl: normalized.plateCropUrl }
    });
  } else if (normalized.plateNumber && normalized.direction !== 'out') {
    // ðŸš€ Tá»° Äá»˜NG Táº O SESSION CHO KHÃCH Láº  (VÃƒNG LAI) Äá»‚ HIá»†N LÃŠN DASHBOARD
    try {
      // 1. TÃ¬m 1 Slot cÃ²n trá»‘ng trong bÃ£i xe
      const Slot = require('../../models/Slot');
      const vType = mapAiVehicleType(payload.vehicleType);
      const availableSlot = await Slot.findOne({
        parkingId: parkingId,
        status: 'available',
        slotType: vType
      });

      if (availableSlot) {
        const visitorSession = await ParkingSession.create({
          parkingId: parkingId,
          slotId: availableSlot._id,
          vehicleNumber: normalized.plateNumber,
          vehicleType: vType,
          entryTime: new Date(),
          status: 'active',
          entryMethod: 'walkin',
          entryVerifiedBy: actorId || null,
          entryDeviceId: device?._id || normalized.deviceId || null,
          entryImageUrl: normalized.snapshotUrl, // áº¢nh toÃ n cáº£nh
          snapshotUrl: normalized.snapshotUrl,   // áº¢nh toÃ n cáº£nh (Dá»± phÃ²ng)
          plateCropUrl: normalized.plateCropUrl,   // áº¢nh biá»ƒn sá»‘
          totalAmount: 0,
          paymentStatus: 'pending',
          notes: payload.detectionStatus === 'manual_review' ? 'AI Detected - Manual review required' : 'AI Detected - Visitor'
        });

        // ÄÃ¡nh dáº¥u Slot nÃ y Ä‘Ã£ bá»‹ chiáº¿m
        availableSlot.status = 'occupied';
        availableSlot.currentBookingId = null; // KhÃ¡ch vÃ£ng lai ko cÃ³ booking
        await availableSlot.save();

        matchInfo.matchedSessionId = visitorSession._id;
      } else {
        console.warn('âŒ KhÃ´ng cÃ²n chá»— trá»‘ng cho khÃ¡ch vÃ£ng lai!');
      }
    } catch (e) { console.error('Lá»—i táº¡o Session vÃ£ng lai:', e); }
  }

  if (device) {
    device.lastSeenAt = new Date();
    device.metadata = {
      ...(device.metadata || {}),
      lastHikvisionEventId: event._id,
      lastHikvisionPlate: normalized.plateNumber,
      lastHikvisionEventAt: event.createdAt,
      lastHikvisionEventType: event.eventType,
    };
    await device.save();
  }

  // ðŸš€ THÃ”NG BÃO Tá»šI DASHBOARD QUA MQTT (REAL-TIME)
  try {
    const { publish } = require('../mqttService');
    publish('anpr/new', {
      eventId: event._id,
      parkingId: event.parkingId,
      deviceId: event.deviceId,
      plateNumber: event.plateNumber,
      vehicleType: payload.vehicleType || 'unknown',
      direction: event.direction,
      snapshotUrl: event.snapshotUrl,
      plateCropUrl: event.plateCropUrl,
      capturedAt: event.createdAt,
      matchInfo: matchInfo
    });
  } catch (mqttErr) {
    console.error('Lá»—i báº¯n MQTT Real-time:', mqttErr);
  }

  return {
    event,
    matchInfo,
    device,
  };
};

const listEvents = async ({ parkingId, limit = 12 }) => {
  const query = {};

  if (parkingId) {
    query.parkingId = parkingId;
  }

  const events = await HikvisionEvent.find(query)
    .populate('parkingId', 'name address')
    .populate('deviceId', 'name code type status ipAddress locationLabel')
    .populate('matchedBookingId', 'bookingId bookingStatus paymentStatus vehicleNumber parkingId')
    .populate('matchedSessionId', 'sessionCode status vehicleNumber entryTime exitTime parkingId')
    .sort({ createdAt: -1 })
    .limit(Math.min(Math.max(Number(limit) || 12, 1), 50));

  return events;
};

const buildMonitorSummary = async ({ parkingId, limit = 12 } = {}) => {
  const [events, devices] = await Promise.all([
    listEvents({ parkingId, limit }),
    Device.find({
      isActive: true,
      ...(parkingId ? { parkingId } : {}),
      type: { $in: ['camera', 'barrier', 'led', 'sensor'] },
    })
      .populate('parkingId', 'name address')
      .sort({ type: 1, name: 1 }),
  ]);

  const stats = events.reduce(
    (acc, event) => {
      acc.total += 1;
      if (event.reviewStatus === 'matched') acc.matched += 1;
      if (event.reviewStatus === 'manual_review') acc.manualReview += 1;
      if (event.eventType === 'BARRIER_CONTROL') acc.barrierActions += 1;
      return acc;
    },
    {
      total: 0,
      matched: 0,
      manualReview: 0,
      barrierActions: 0,
    },
  );

  const cameras = devices.filter((device) => device.type === 'camera');
  const barriers = devices.filter((device) => device.type === 'barrier');
  const onlineDevices = devices.filter((device) => device.status === 'online');

  return {
    events,
    devices,
    stats: {
      ...stats,
      cameraCount: cameras.length,
      barrierCount: barriers.length,
      onlineDeviceCount: onlineDevices.length,
    },
  };
};

const triggerBarrierOpen = async ({
  deviceId,
  actorId,
  parkingId = null,
  reason = '',
  payload = {},
} = {}) => {
  const device = await Device.findById(deviceId).populate('parkingId', 'name address');

  if (!device) {
    return {
      success: false,
      status: 404,
      message: 'Barrier device not found',
    };
  }

  if (device.type !== 'barrier') {
    return {
      success: false,
      status: 400,
      message: 'Selected device is not a barrier',
    };
  }

  const commandResult = await simulateDeviceCommand({
    device,
    command: 'open',
    payload: {
      source: payload.source || 'hikvision',
      reason,
      ...payload,
    },
    actorId,
  });

  if (!commandResult.success) {
    return {
      success: false,
      status: 400,
      message: commandResult.message,
      data: commandResult,
    };
  }

  const event = await HikvisionEvent.create({
    parkingId: parkingId || device.parkingId?._id || device.parkingId || null,
    deviceId: device._id,
    cameraId: null,
    eventType: 'BARRIER_CONTROL',
    eventState: 'active',
    plateNumber: normalizePlate(payload.plateNumber),
    laneNo: toNumber(payload.laneNo),
    entranceNo: toNumber(payload.entranceNo),
    direction: normalizeText(payload.direction),
    confidenceLevel: toNumber(payload.confidenceLevel),
    barrierGateCtrlType: 1,
    reviewStatus: 'approved',
    source: payload.source || 'hikvision',
    rawPayload: payload,
    notes: reason || 'Barrier opened from staff web',
  });

  device.metadata = {
    ...(device.metadata || {}),
    lastBarrierActionEventId: event._id,
  };
  await device.save();

  return {
    success: true,
    message: 'Barrier open command sent successfully',
    data: {
      device,
      event,
      command: commandResult.data?.command || 'open',
    },
  };
};

module.exports = {
  buildMonitorSummary,
  normalizeEventPayload,
  normalizePlate,
  persistEvent,
  resolveDeviceCameraContext,
  triggerBarrierOpen,
};




