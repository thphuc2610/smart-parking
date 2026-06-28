const mqtt = require('mqtt');
const logger = require('../utils/logger');

let client = null;

const connectMQTT = () => {
  const brokerUrl = process.env.MQTT_BROKER_URL;
  
  if (!brokerUrl) {
    logger.warn('⚠️ MQTT_BROKER_URL not defined in .env. Skipping MQTT connection.');
    return null;
  }

  const options = {
    clientId: process.env.MQTT_CLIENT_ID || 'parking_backend',
    username: process.env.MQTT_USERNAME || undefined,
    password: process.env.MQTT_PASSWORD || undefined,
    clean: true,
    reconnectPeriod: 5000,
  };

  logger.info(`📡 Connecting to MQTT Broker: ${brokerUrl}...`);
  client = mqtt.connect(brokerUrl, options);

  client.on('connect', () => {
    logger.info('✅ Connected to MQTT Broker (EMQX/MQTTX).');
    const baseTopic = process.env.MQTT_BASE_TOPIC || 'smart_parking';
    client.subscribe(`${baseTopic}/#`, (err) => {
      if (!err) {
        logger.info(`📡 Subscribed to MQTT topic: ${baseTopic}/#`);
      }
    });
  });

  client.on('error', (err) => {
    logger.error(`❌ MQTT Connection Error: ${err.message || err}`);
  });

  client.on('message', (topic, message) => {
    handleIncomingMessage(topic, message.toString());
  });

  return client;
};

const Slot = require('../models/Slot');

const handleIncomingMessage = async (topic, payload) => {
  try {
    const data = JSON.parse(payload);
    logger.debug(`📩 MQTT Message: [${topic}]`, data);
    
    // Topic: smart_parking/slot/update
    // Payload: { "slotNumber": "A001", "status": "occupied" }
    if (topic.endsWith('slot/update')) {
      const { slotNumber, status } = data;
      if (slotNumber && status) {
        const result = await Slot.findOneAndUpdate(
          { slotNumber },
          { status, updatedAt: new Date() },
          { new: true }
        );
        if (result) {
          logger.info(`✅ Updated Slot ${slotNumber} to ${status} via MQTT`);
        }
      }
    }
  } catch (e) {
    logger.warn(`📩 MQTT raw message: [${topic}] ${payload}`);
  }
};

const publish = (topic, payload) => {
  if (!client || !client.connected) {
    logger.warn('⚠️ MQTT Client not connected. Cannot publish.');
    return false;
  }
  const fullTopic = `${process.env.MQTT_BASE_TOPIC || 'smart_parking'}/${topic}`;
  client.publish(fullTopic, JSON.stringify(payload), { qos: 1 });
  logger.info(`📤 MQTT Publish: [${fullTopic}]`, payload);
  return true;
};

module.exports = { connectMQTT, publish };
