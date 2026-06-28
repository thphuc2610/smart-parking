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
          '-stats': '',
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
        // Watchdog: Giám sát luồng dữ liệu thực tế từ FFmpeg
        let lastData = Date.now();
        
        // Cập nhật lastData khi có dữ liệu mới hoặc frame mới
        stream.stream.stdout.on('data', () => { lastData = Date.now(); });
        stream.stream.stderr.on('data', (data) => { 
          const msg = data.toString();
          // Cập nhật lastData nếu thấy log frame (FFmpeg đang xử lý hình ảnh)
          if (msg.includes('frame=')) {
            lastData = Date.now();
          }
          
          // Bắt các lỗi kết nối mạng cụ thể
          if (msg.includes('Error number -10054 occurred') || msg.includes('Connection refused')) {
            console.log(`[WATCHDOG] Mất kết nối mạng cho thiết bị ${deviceId}`);
            Device.findByIdAndUpdate(deviceId, { status: 'offline' }).exec();
          }
        });

        // Kiểm tra định kỳ mỗi 2 giây
        const watchdogInterval = setInterval(async () => {
          const timeSinceLastData = Date.now() - lastData;
          // Nếu quá 8 giây không có frame mới nhưng vẫn còn tiến trình
          if (timeSinceLastData > 8000) { 
            console.log(`[WATCHDOG] Camera ${deviceId} bị lỗi tín hiệu (No frames for 8s).`);
            await Device.findByIdAndUpdate(deviceId, { status: 'error' });
            try { stream.stop(); } catch(e) {}
            delete activeStreams[deviceId];
            clearInterval(watchdogInterval);
          }
        }, 2000);

        stream.stream.on('close', async (code) => {
          clearInterval(watchdogInterval);
          console.log(`FFmpeg process closed with code ${code} for device: ${deviceId}`);
          
          // Khi đóng tiến trình, kiểm tra xem là lỗi mạng (offline) hay lỗi tín hiệu (error)
          const currentDevice = await Device.findById(deviceId);
          if (currentDevice && currentDevice.status !== 'maintenance') {
            // Nếu code != 0 thường là do lỗi kết nối đột ngột (rút điện)
            const newStatus = code === 0 ? 'offline' : 'offline'; // Mặc định về offline nếu đóng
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
