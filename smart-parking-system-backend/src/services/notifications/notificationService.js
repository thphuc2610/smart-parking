const logger = require('../../utils/logger');

const notify = async ({ type, recipientId, title, message, payload = {} }) => {
  logger.info('Notification simulated', {
    type,
    recipientId,
    title,
    message,
    payload,
  });

  return {
    success: true,
    simulated: true,
    type,
    recipientId,
    title,
    message,
    payload,
  };
};

const notifyOverstay = async ({ userId, bookingId, sessionId, fineAmount }) => {
  return notify({
    type: 'overstay',
    recipientId: userId,
    title: 'Overstay detected',
    message: `Overstay fine calculated: ${fineAmount}`,
    payload: {
      bookingId,
      sessionId,
      fineAmount,
    },
  });
};

const notifyParkingEntry = async ({ userId, bookingId, sessionId, vehicleNumber }) => {
  return notify({
    type: 'parking_entry',
    recipientId: userId,
    title: 'Parking entry confirmed',
    message: `Vehicle ${vehicleNumber} entered the parking lot`,
    payload: {
      bookingId,
      sessionId,
      vehicleNumber,
    },
  });
};

const notifyParkingExit = async ({ userId, bookingId, sessionId, vehicleNumber }) => {
  return notify({
    type: 'parking_exit',
    recipientId: userId,
    title: 'Parking exit confirmed',
    message: `Vehicle ${vehicleNumber} exited the parking lot`,
    payload: {
      bookingId,
      sessionId,
      vehicleNumber,
    },
  });
};

module.exports = {
  notify,
  notifyOverstay,
  notifyParkingEntry,
  notifyParkingExit,
};
