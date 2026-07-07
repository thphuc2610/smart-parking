const Stream = require('node-rtsp-stream');
const Device = require('../../models/Device');

// Inject ffmpeg-static path so node-rtsp-stream can find it without system install
const ffmpegPath = require('ffmpeg-static');
const path = require('path');
process.env.PATH = path.dirname(ffmpegPath) + path.delimiter + process.env.PATH;

// Active streams map: { deviceId: { stream, port, lastAccessed, wsClients, startedAt } }
const activeStreams = {};
// Tracks in-flight init promises to prevent duplicate spawns
const initializingStreams = {};
let currentPort = 9991;

const buildRtspUrl = (device) => {
  const hikvision = device.config?.hikvision || {};
  const streamUrl =
    hikvision.rtspUrl ||
    hikvision.liveStreamUrl ||
    hikvision.streamUrl ||
    device.metadata?.rtspUrl ||
    device.metadata?.streamUrl ||
    device.config?.streamUrl;

  if (streamUrl && String(streamUrl).startsWith('rtsp://')) {
    return streamUrl;
  }

  const { ipAddress } = device;
  if (!ipAddress) throw new Error('Device IP Address is not configured');

  const username = hikvision.username || 'admin';
  const password = hikvision.password || '';
  const channelId = hikvision.channelId || device.config?.channelId || '101';

  const encodedUser = encodeURIComponent(username);
  const encodedPass = encodeURIComponent(password);

  return `rtsp://${encodedUser}:${encodedPass}@${ipAddress}:554/Streaming/Channels/${channelId}`;
};

const maskRtspUrl = (rtspUrl) => rtspUrl.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:***@');

/**
 * Starts an RTSP-to-WebSocket stream for a camera device.
 * Returns the WebSocket port the client should connect to.
 */
const startCameraStream = async (deviceId) => {
  // Reuse existing stream ONLY if it's healthy
  if (activeStreams[deviceId]) {
    const info = activeStreams[deviceId];
    // Check if FFmpeg is still alive
    if (info.stream && info.stream.stream && !info.stream.stream.killed) {
      info.lastAccessed = Date.now();
      return { success: true, wsPort: info.port };
    } else {
      console.log(`Stream for ${deviceId} is dead, cleaning up...`);
      try { info.stream.stop(); } catch(e) {}
      delete activeStreams[deviceId];
    }
  }

  // Wait for an in-flight init instead of spawning a duplicate
  if (initializingStreams[deviceId]) {
    return initializingStreams[deviceId];
  }

  const initPromise = (async () => {
    const device = await Device.findById(deviceId);
    if (!device) throw new Error('Device not found');
    if (device.type !== 'camera') throw new Error('Device is not a camera');

    const rtspUrl = buildRtspUrl(device);
    const wsPort = currentPort++;

    console.log(`Starting RTSP Stream for device ${deviceId} at port ${wsPort}`);
    console.log(`RTSP URL: ${maskRtspUrl(rtspUrl)}`);

    try {
      const stream = new Stream({
        name: `cam_${deviceId}`,
        streamUrl: rtspUrl,
        wsPort,
        ffmpegPath,
        ffmpegOptions: {
          '-rtsp_transport': 'tcp',
          '-nostats': '',
          '-loglevel': 'warning',
          '-r': 25,
          '-reconnect': '1',
          '-reconnect_at_eof': '1',
          '-reconnect_streamed': '1',
          '-reconnect_delay_max': '2',
        },
      });

      activeStreams[deviceId] = {
        stream,
        port: wsPort,
        lastAccessed: Date.now(),
        startedAt: new Date(),
        wsClients: 0,
      };

      // Track WebSocket client connections
      stream.on('wsconnect', () => {
        if (activeStreams[deviceId]) activeStreams[deviceId].wsClients++;
      });
      stream.on('wsdisconnect', () => {
        if (activeStreams[deviceId]) activeStreams[deviceId].wsClients = Math.max(0, activeStreams[deviceId].wsClients - 1);
      });

      // Set device to online
      await Device.findByIdAndUpdate(deviceId, { 
        status: 'online',
        lastSeenAt: new Date() 
      });

      // Handle stream errors or exits to set device offline
      stream.on('exitWithError', async () => {
        console.log(`Stream exited with error for device: ${deviceId}`);
        await Device.findByIdAndUpdate(deviceId, { status: 'offline' });
        delete activeStreams[deviceId];
      });

      if (stream.stream) {
        // Watchdog: GiÃ¡m sÃ¡t luá»“ng dá»¯ liá»‡u thá»±c táº¿ tá»« FFmpeg
        let lastData = Date.now();
        
        // Cáº­p nháº­t lastData khi cÃ³ dá»¯ liá»‡u má»›i hoáº·c frame má»›i
        stream.stream.stdout.on('data', () => { lastData = Date.now(); });
        stream.stream.stderr.on('data', (data) => { 
          const msg = data.toString();
          // Cáº­p nháº­t lastData náº¿u tháº¥y log frame (FFmpeg Ä‘ang xá»­ lÃ½ hÃ¬nh áº£nh)
          if (msg.includes('frame=')) {
            lastData = Date.now();
          }
          
          // Báº¯t cÃ¡c lá»—i káº¿t ná»‘i máº¡ng cá»¥ thá»ƒ
          if (msg.includes('Error number -10054 occurred') || msg.includes('Connection refused')) {
            console.log(`[WATCHDOG] Máº¥t káº¿t ná»‘i máº¡ng cho thiáº¿t bá»‹ ${deviceId}`);
            Device.findByIdAndUpdate(deviceId, { status: 'offline' }).exec();
          }
        });

        // Kiá»ƒm tra Ä‘á»‹nh ká»³ má»—i 2 giÃ¢y
        const watchdogInterval = setInterval(async () => {
          const timeSinceLastData = Date.now() - lastData;
          // Náº¿u quÃ¡ 8 giÃ¢y khÃ´ng cÃ³ frame má»›i nhÆ°ng váº«n cÃ²n tiáº¿n trÃ¬nh
          if (timeSinceLastData > 8000) { 
            console.log(`[WATCHDOG] Camera ${deviceId} bá»‹ lá»—i tÃ­n hiá»‡u (No frames for 8s).`);
            await Device.findByIdAndUpdate(deviceId, { status: 'error' });
            try { stream.stop(); } catch(e) {}
            delete activeStreams[deviceId];
            clearInterval(watchdogInterval);
          }
        }, 2000);

        stream.stream.on('close', async (code) => {
          clearInterval(watchdogInterval);
          console.log(`FFmpeg process closed with code ${code} for device: ${deviceId}`);
          
          // Khi Ä‘Ã³ng tiáº¿n trÃ¬nh, kiá»ƒm tra xem lÃ  lá»—i máº¡ng (offline) hay lá»—i tÃ­n hiá»‡u (error)
          const currentDevice = await Device.findById(deviceId);
          if (currentDevice && currentDevice.status !== 'maintenance') {
            // Náº¿u code != 0 thÆ°á»ng lÃ  do lá»—i káº¿t ná»‘i Ä‘á»™t ngá»™t (rÃºt Ä‘iá»‡n)
            const newStatus = code === 0 ? 'offline' : 'offline'; // Máº·c Ä‘á»‹nh vá» offline náº¿u Ä‘Ã³ng
            await Device.findByIdAndUpdate(deviceId, { status: newStatus });
          }
          delete activeStreams[deviceId];
        });
      }

      device.metadata = {
        ...(device.metadata || {}),
        lastStreamAttemptAt: new Date(),
        lastStreamWsPort: wsPort,
      };
      await device.save();

      return { success: true, wsPort, streamSource: 'rtsp' };
    } catch (err) {
      console.error('Error starting RTSP stream:', err);
      throw new Error('Failed to start stream');
    } finally {
      delete initializingStreams[deviceId];
    }
  })();

  initializingStreams[deviceId] = initPromise;
  return initPromise;
};

/**
 * Returns real-time status of all active streams in memory.
 * { [deviceId]: { streaming: true, wsPort, wsClients, startedAt, lastAccessed } }
 */
const getStreamStatus = () => {
  const result = {};
  for (const [deviceId, info] of Object.entries(activeStreams)) {
    result[deviceId] = {
      streaming: true,
      wsPort: info.port,
      wsClients: info.wsClients || 0,
      startedAt: info.startedAt || null,
      lastAccessed: info.lastAccessed ? new Date(info.lastAccessed) : null,
    };
  }
  return result;
};

module.exports = { startCameraStream, getStreamStatus };


