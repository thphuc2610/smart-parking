const crypto = require('crypto');
const http = require('http');
const https = require('https');
const Device = require('../../models/Device');
const logger = require('../../utils/logger');
const { persistEvent } = require('./hikvisionService');

const DEFAULT_EVENT_PATH = '/ISAPI/Event/notification/alertStream';
const DEFAULT_DEDUP_MS = 5000;

class HikvisionEventStreamService {
  constructor() {
    this.streams = new Map();
    this.recentEvents = new Map();
  }

  async startAll() {
    const cameras = await Device.find({ type: 'camera', isActive: true });
    logger.info(`Hikvision Event Stream: starting for ${cameras.length} camera(s).`);
    for (const camera of cameras) {
      this.start(camera);
    }
  }

  start(camera) {
    const deviceId = camera._id.toString();
    if (this.streams.has(deviceId)) {
      return this.streams.get(deviceId);
    }

    const config = this.buildConfig(camera);
    if (!config.host || !config.username || !config.password) {
      logger.warn(`Hikvision Event Stream: missing host/credentials for camera ${camera.name}`);
      return null;
    }

    const state = {
      camera,
      config,
      stopped: false,
      req: null,
      reconnectTimer: null,
      buffer: '',
    };
    this.streams.set(deviceId, state);
    this.openStream(state);
    return state;
  }

  stop(deviceId) {
    const state = this.streams.get(String(deviceId));
    if (!state) return;
    state.stopped = true;
    if (state.reconnectTimer) clearTimeout(state.reconnectTimer);
    if (state.req) state.req.destroy();
    this.streams.delete(String(deviceId));
  }

  stopAll() {
    for (const deviceId of this.streams.keys()) {
      this.stop(deviceId);
    }
  }

  getStatus() {
    return Array.from(this.streams.values()).map((state) => ({
      deviceId: state.camera._id,
      name: state.camera.name,
      host: state.config.host,
      path: state.config.path,
      stopped: state.stopped,
    }));
  }

  buildConfig(camera) {
    const hikvision = camera.config?.hikvision || {};
    const protocol = hikvision.protocol || 'http';
    const port = Number(hikvision.eventPort || hikvision.port || (protocol === 'https' ? 443 : 80));
    return {
      protocol,
      host: hikvision.host || camera.ipAddress,
      port,
      path: hikvision.eventStreamPath || DEFAULT_EVENT_PATH,
      username: hikvision.username || 'admin',
      password: hikvision.password || '',
      direction: resolveDirection(camera),
      dedupMs: Number(hikvision.eventDedupMs || DEFAULT_DEDUP_MS),
    };
  }

  openStream(state, authHeader = null) {
    if (state.stopped) return;

    const transport = state.config.protocol === 'https' ? https : http;
    const headers = {
      Accept: 'multipart/mixed, application/xml, text/xml, */*',
      Connection: 'keep-alive',
    };
    if (authHeader) headers.Authorization = authHeader;

    const req = transport.request({
      host: state.config.host,
      port: state.config.port,
      path: state.config.path,
      method: 'GET',
      headers,
      timeout: 0,
    }, (res) => {
      if (res.statusCode === 401 && res.headers['www-authenticate'] && !authHeader) {
        res.resume();
        const digestHeader = buildDigestHeader({
          method: 'GET',
          path: state.config.path,
          username: state.config.username,
          password: state.config.password,
          challenge: res.headers['www-authenticate'],
        });
        this.openStream(state, digestHeader);
        return;
      }

      if (res.statusCode >= 400) {
        logger.warn(`Hikvision Event Stream ${state.camera.name}: HTTP ${res.statusCode}`);
        res.resume();
        this.scheduleReconnect(state);
        return;
      }

      logger.info(`Hikvision Event Stream connected: ${state.camera.name}`);
      res.setEncoding('utf8');
      res.on('data', (chunk) => this.consumeChunk(state, chunk));
      res.on('end', () => this.scheduleReconnect(state));
    });

    state.req = req;
    req.on('error', (error) => {
      if (!state.stopped) {
        logger.warn(`Hikvision Event Stream ${state.camera.name}: ${error.message}`);
        this.scheduleReconnect(state);
      }
    });
    req.end();
  }

  scheduleReconnect(state) {
    if (state.stopped || state.reconnectTimer) return;
    state.reconnectTimer = setTimeout(() => {
      state.reconnectTimer = null;
      this.openStream(state);
    }, 5000);
  }

  consumeChunk(state, chunk) {
    state.buffer += chunk;
    if (state.buffer.length > 1024 * 1024) {
      state.buffer = state.buffer.slice(-256 * 1024);
    }

    let xml;
    while ((xml = takeXmlEvent(state)) || (xml = takeJsonEvent(state))) {
      this.handleRawEvent(state, xml).catch((error) => {
        logger.error('Hikvision Event Stream: failed to persist event', { error });
      });
    }
  }

  async handleRawEvent(state, raw) {
    const event = normalizeRawHikvisionEvent(raw, state.camera, state.config);
    if (!event) return;

    const key = [
      state.camera._id,
      event.eventType,
      event.ANPR?.licensePlate || event.plateNumber || '',
      event.direction || '',
    ].join('|');
    const now = Date.now();
    const lastAt = this.recentEvents.get(key) || 0;
    if (now - lastAt < state.config.dedupMs) {
      return;
    }
    this.recentEvents.set(key, now);

    await persistEvent(event);
  }
}

function resolveDirection(camera) {
  const value = `${camera.config?.direction || ''} ${camera.locationLabel || ''} ${camera.name || ''}`.toLowerCase();
  if (value.includes('ra') || value.includes('out') || value.includes('exit')) return 'out';
  return 'in';
}

function takeXmlEvent(state) {
  const start = state.buffer.indexOf('<EventNotificationAlert');
  if (start === -1) return null;
  const endTag = '</EventNotificationAlert>';
  const end = state.buffer.indexOf(endTag, start);
  if (end === -1) return null;
  const xml = state.buffer.slice(start, end + endTag.length);
  state.buffer = state.buffer.slice(end + endTag.length);
  return xml;
}

function takeJsonEvent(state) {
  const start = state.buffer.indexOf('{');
  if (start === -1) return null;
  const end = state.buffer.indexOf('\n', start);
  if (end === -1) return null;
  const raw = state.buffer.slice(start, end).trim();
  state.buffer = state.buffer.slice(end + 1);
  if (!raw.endsWith('}')) return null;
  return raw;
}

function normalizeRawHikvisionEvent(raw, camera, config = {}) {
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

function normalizeHikvisionObject(input, camera, config = {}) {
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

function buildDigestHeader({ method, path, username, password, challenge }) {
  const params = {};
  challenge.replace(/^Digest\s+/i, '').split(',').forEach((part) => {
    const [key, ...rest] = part.trim().split('=');
    params[key] = rest.join('=').replace(/^"|"$/g, '');
  });

  const realm = params.realm || '';
  const nonce = params.nonce || '';
  const qop = (params.qop || '').split(',')[0] || 'auth';
  const nc = '00000001';
  const cnonce = crypto.randomBytes(8).toString('hex');
  const ha1 = md5(`${username}:${realm}:${password}`);
  const ha2 = md5(`${method}:${path}`);
  const response = md5(`${ha1}:${nonce}:${nc}:${cnonce}:${qop}:${ha2}`);

  return [
    `Digest username="${username}"`,
    `realm="${realm}"`,
    `nonce="${nonce}"`,
    `uri="${path}"`,
    `qop=${qop}`,
    `nc=${nc}`,
    `cnonce="${cnonce}"`,
    `response="${response}"`,
  ].join(', ');
}

function md5(value) {
  return crypto.createHash('md5').update(value).digest('hex');
}

module.exports = new HikvisionEventStreamService();
module.exports.normalizeRawHikvisionEvent = normalizeRawHikvisionEvent;
