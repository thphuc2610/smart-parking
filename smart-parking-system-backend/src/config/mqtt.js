const mqtt = require('mqtt');
const logger = require('../utils/logger');

const options = {
  clientId: process.env.MQTT_CLIENT_ID || 'parking_backend',
  username: process.env.MQTT_USERNAME,
  password: process.env.MQTT_PASSWORD,
  clean: true,
  reconnectPeriod: 5000,
};

const client = mqtt.connect(process.env.MQTT_BROKER_URL, options);

client.on('connect', () => {
  logger.info('Connected to EMQX MQTT Broker.');
  client.subscribe(`${process.env.MQTT_BASE_TOPIC}/#`, (err) => {
    if (!err) {
      logger.info(`Subscribed to topic: ${process.env.MQTT_BASE_TOPIC}/#`);
    }
  });
});

client.on('error', (err) => {
  logger.error('MQTT Connection Error:', err);
});

client.on('message', (topic, message) => {
  logger.debug(`Received MQTT message: ${topic} - ${message.toString()}`);
  // Handle message logic here or delegate to a service
});

module.exports = client;
