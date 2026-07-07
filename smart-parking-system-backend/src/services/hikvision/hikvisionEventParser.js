function normalizeRawHikvisionEvent(raw, camera = {}, config = {}) {
  const text = String(raw || '').trim();
  if (!text) return null;

  if (text.startsWith('{')) {
    try {
      return normalizeHikvisionObject(JSON.parse(text), camera, config);
    } catch (error) {
      return null;
    }
  }

  const eventType = tag(text, 'eventType') || tag(text, 'eventDescription') || 'hikvision_event';
  const licensePlate = firstValue([
    tag(text, 'licensePlate'),
    tag(text, 'plateNumber'),
    tag(text, 'plateNo'),
    tag(text, 'originalLicensePlate'),
  ]);
  const vehicleType = firstValue([tag(text, 'vehicleType'), tag(text, 'vehicleCategory'), tag(text, 'targetType')]);
  const confidence = firstValue([tag(text, 'confidenceLevel'), tag(text, 'confidence'), tag(text, 'detectionConfidence')]);
  const pictureUrl = firstValue([
    tag(text, 'pictureURL'),
    tag(text, 'pictureUrl'),
    tag(text, 'URL'),
    tag(text, 'picUrl'),
    extractPictureInfoUrl(text),
  ]);

  return normalizeHikvisionObject({
    deviceId: camera._id,
    parkingId: camera.parkingId,
    eventType,
    eventState: tag(text, 'eventState') || 'active',
    direction: config.direction,
    vehicleType,
    snapshotUrl: pictureUrl,
    plateCropUrl: pictureUrl,
    ANPR: {
      licensePlate,
      confidenceLevel: confidence,
      direction: config.direction,
      pictureURL: pictureUrl,
    },
    rawPayload: { xml: text },
  }, camera, config);
}

function normalizeHikvisionObject(input, camera = {}, config = {}) {
  const source = input.event || input.data || input;
  const anpr = source.ANPR || source.anpr || {};
  const plate = firstValue([
    anpr.licensePlate,
    anpr.plateNumber,
    source.licensePlate,
    source.plateNumber,
    source.vehicleNumber,
  ]);

  const eventType = String(source.eventType || anpr.eventType || 'hikvision_event');
  const isVehicleEvent = /ANPR|vehicle|Traffic|linedetection|fielddetection|VMD/i.test(eventType)
    || plate
    || source.vehicleType
    || anpr.vehicleType;

  if (!isVehicleEvent) return null;

  return {
    parkingId: source.parkingId || camera.parkingId,
    deviceId: source.deviceId || camera._id,
    cameraId: source.cameraId || camera._id,
    eventType: plate ? 'ANPR' : eventType,
    eventState: source.eventState || 'active',
    direction: source.direction || anpr.direction || config.direction,
    vehicleType: source.vehicleType || anpr.vehicleType || source.vehicleCategory || 'car',
    snapshotUrl: source.snapshotUrl || source.pictureURL || source.pictureUrl || anpr.pictureURL || '',
    plateCropUrl: source.plateCropUrl || anpr.plateCropUrl || source.pictureURL || source.pictureUrl || '',
    ANPR: {
      licensePlate: plate,
      confidenceLevel: anpr.confidenceLevel || source.confidenceLevel || source.confidence,
      direction: source.direction || anpr.direction || config.direction,
      pictureURL: source.pictureURL || source.pictureUrl || anpr.pictureURL || source.snapshotUrl || '',
      plateCropUrl: source.plateCropUrl || anpr.plateCropUrl || '',
    },
    source: 'hikvision_event_stream',
    rawPayload: input.rawPayload || input,
  };
}

function tag(xml, name) {
  const match = xml.match(new RegExp(`<(?:\\w+:)?${name}[^>]*>([\\s\\S]*?)<\\/(?:\\w+:)?${name}>`, 'i'));
  return match ? decodeXml(match[1].trim()) : '';
}

function extractPictureInfoUrl(xml) {
  const match = xml.match(/<pictureInfo[\s\S]*?<url[^>]*>([\s\S]*?)<\/url>/i);
  return match ? decodeXml(match[1].trim()) : '';
}

function decodeXml(value) {
  return String(value || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function firstValue(values) {
  return values.find((value) => value !== undefined && value !== null && value !== '') || '';
}

module.exports = {
  normalizeRawHikvisionEvent,
  normalizeHikvisionObject,
};
