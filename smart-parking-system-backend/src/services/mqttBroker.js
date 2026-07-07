const net = require('net');
const http = require('http');
const logger = require('../utils/logger');
const ws = require('websocket-stream');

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

  const tcpServer = net.createServer(aedes.handle);
  tcpServer.on('error', (err) => {
    logger.warn(`MQTT TCP (1883): ${err.message}`);
  });

  const tcp1883OK = await tryListen(tcpServer, 1883);
  if (tcp1883OK) {
    logger.info('MQTT TCP Server started on port 1883');
  } else {
    logger.warn('MQTT TCP port 1883 already in use, skipping internal broker.');
  }

  const httpServer = http.createServer();
  const wss = ws.createServer({ server: httpServer }, aedes.handle);

  httpServer.on('error', (err) => {
    if (err.code !== 'EADDRINUSE') {
      logger.warn(`MQTT WS httpServer (9001): ${err.message}`);
    }
  });

  wss.on('error', (err) => {
    if (err.code !== 'EADDRINUSE') {
      logger.warn(`MQTT WS wss (9001): ${err.message}`);
    }
  });

  const ws9001OK = await tryListen(httpServer, 9001);
  if (ws9001OK) {
    logger.info('MQTT WebSocket Server started on port 9001');
  } else {
    logger.warn('MQTT WebSocket port 9001 already in use, skipping.');
  }

  aedes.on('client', (client) => {
    logger.info(`MQTT Client Connected: ${client ? client.id : 'unknown'}`);
  });
};

module.exports = { startInternalBroker };
