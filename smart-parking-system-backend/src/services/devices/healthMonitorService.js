const cron = require('node-cron');
const Device = require('../../models/Device');
const net = require('net');

/**
 * Checks if a TCP port is open on a given host
 */
const checkPort = (host, port, timeout = 3000) => {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let status = false;

    socket.setTimeout(timeout);
    
    socket.on('connect', () => {
      status = true;
      socket.destroy();
    });

    socket.on('timeout', () => {
      socket.destroy();
    });

    socket.on('error', () => {
      socket.destroy();
    });

    socket.on('close', () => {
      resolve(status);
    });

    socket.connect(port, host);
  });
};

/**
 * Background task to monitor health of all devices
 */
const startHealthMonitor = () => {
  // Check all devices every 3 seconds for IoT Realtime experience
  cron.schedule('*/3 * * * * *', async () => {
    const devices = await Device.find({ isActive: true });
    
    for (const device of devices) {
      if (!device.ipAddress) continue;

      let isAlive = false;
      
      // Determine port to check based on type
      let portToCheck = 80; 
      if (device.type === 'camera') portToCheck = 554; // RTSP
      
      // Fast timeout for responsive UI
      isAlive = await checkPort(device.ipAddress, portToCheck, 1000);

      const newStatus = isAlive ? 'online' : 'offline';
      
      if (device.status !== newStatus) {
        // IoT Logic:
        // 1. Nếu mất kết nối mạng hoàn toàn -> Chuyển sang Offline
        if (!isAlive) {
          console.log(`[IoT Monitor] ${device.name} mất kết nối mạng (Port 554 đóng).`);
          await Device.findByIdAndUpdate(device._id, { status: 'offline' });
        } 
        // 2. Nếu có mạng trở lại VÀ đang ở trạng thái Offline -> Chuyển sang Online
        // Lưu ý: Không tự chuyển từ 'error' (lỗi hình) sang 'online' nếu chưa có hình thật.
        else if (isAlive && device.status === 'offline') {
          console.log(`[IoT Monitor] ${device.name} đã có mạng trở lại.`);
          await Device.findByIdAndUpdate(device._id, { 
            status: 'online',
            lastSeenAt: new Date()
          });
        }
      }
    }
  });
};

module.exports = { startHealthMonitor };
