const net = require('net');
const http = require('http');
const logger = require('../utils/logger');
const ws = require('websocket-stream');

/**
 * Thử lắng nghe một port. Trả về true nếu thành công, false nếu port đã bị chiếm.
 * Dùng await để đảm bảo kết quả trước khi tiếp tục.
 */
const tryListen = (server, port) =>
  new Promise((resolve) => {
    server.once('listening', () => resolve(true));
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(false);
      } else {
        logger.error(`Server error on port ${port}: ${err.message}`);
        resolve(false);
      }
    });
    server.listen(port);
  });

const startInternalBroker = async () => {
  const aedesModule = await import('aedes');
  const AedesClass = aedesModule.Aedes;
  const aedes = await AedesClass.createBroker();

  // ── 1. Port 1883: TCP MQTT ──────────────────────────────────────────────
  const tcpServer = net.createServer(aedes.handle);
  // Thêm error handler thường trực để không crash nếu có lỗi phát sinh sau này
  tcpServer.on('error', (err) => {
    logger.warn(`MQTT TCP (1883): ${err.message}`);
  });

  const tcp1883OK = await tryListen(tcpServer, 1883);
  if (tcp1883OK) {
    logger.info('🏠 MQTT TCP Server started on port 1883');
  } else {
    logger.warn('⚠️  MQTT TCP port 1883 already in use — skipping (existing broker detected).');
  }

  // ── 2. Port 9001: WebSocket MQTT ────────────────────────────────────────
  const httpServer = http.createServer();

  // ws.createServer wraps httpServer với ws.Server bên trong.
  // ws.Server sẽ re-emit lỗi của httpServer lên chính nó.
  // => Phải thêm handler cho CẢ HAI: httpServer VÀ wss.
  const wss = ws.createServer({ server: httpServer }, aedes.handle);

  httpServer.on('error', (err) => {
    // Bắt lỗi ở tầng http — ngăn không cho nó bubble lên
    if (err.code !== 'EADDRINUSE') {
      logger.warn(`MQTT WS httpServer (9001): ${err.message}`);
    }
  });
  wss.on('error', (err) => {
    // Bắt lỗi ở tầng ws.Server — đây là nguyên nhân crash trước đây
    if (err.code !== 'EADDRINUSE') {
      logger.warn(`MQTT WS wss (9001): ${err.message}`);
    }
  });

  const ws9001OK = await tryListen(httpServer, 9001);
  if (ws9001OK) {
    logger.info('🌐 MQTT WebSocket Server started on port 9001');
  } else {
    logger.warn('⚠️  MQTT WebSocket port 9001 already in use — skipping.');
  }

  // ── Client events ────────────────────────────────────────────────────────
  aedes.on('client', (client) => {
    logger.info(`📡 MQTT Client Connected: ${client ? client.id : 'unknown'}`);
  });
};

module.exports = { startInternalBroker };
