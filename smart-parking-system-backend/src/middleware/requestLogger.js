const logger = require('../utils/logger');

const requestLogger = (req, res, next) => {
  const startedAt = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startedAt;
    const shouldLogSuccess = process.env.DEBUG_REQUESTS === 'true';

    if (res.statusCode < 400 && !shouldLogSuccess) {
      return;
    }

    const level = res.statusCode >= 400 ? 'warn' : 'request';

    logger.writeLog(level, 'HTTP request completed', {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs,
      ip: req.ip,
      userId: req.user?.userId,
      role: req.user?.role,
    });
  });

  next();
};

module.exports = requestLogger;
