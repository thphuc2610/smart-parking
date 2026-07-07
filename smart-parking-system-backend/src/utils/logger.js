const fs = require('fs');
const path = require('path');

const LOG_ROOT = path.resolve(__dirname, '../../logs');

const LEVELS = {
  info: 'info',
  warn: 'warn',
  error: 'error',
  debug: 'debug',
  request: 'request',
  device: 'device',
  payment: 'payment',
};

const getDateFolderName = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const ensureLogDir = (date = new Date()) => {
  const dir = path.join(LOG_ROOT, getDateFolderName(date));
  fs.mkdirSync(dir, { recursive: true });
  return dir;
};

const getLogPath = (level, date = new Date()) => {
  const dir = ensureLogDir(date);
  return path.join(dir, `${level}-log-0.log`);
};

const safeConsoleLog = (...args) => {
  try {
    console.log(...args);
  } catch (error) {
    if (error?.code !== 'EPIPE') {
      try { console.error('Console log failed:', error); } catch (_) {}
    }
  }
};

const safeConsoleError = (...args) => {
  try {
    console.error(...args);
  } catch (_) {}
};

process.stdout?.on?.('error', (error) => {
  if (error.code !== 'EPIPE') safeConsoleError('stdout error:', error);
});
process.stderr?.on?.('error', () => {});

const normalizeError = (error) => {
  if (!error) return undefined;
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return error;
};

const writeLog = (level, message, meta = {}) => {
  const normalizedLevel = LEVELS[level] || LEVELS.info;
  const now = new Date();
  const entry = {
    timestamp: now.toISOString(),
    level: normalizedLevel,
    message,
    ...meta,
  };

  if (meta.error) {
    entry.error = normalizeError(meta.error);
  }

  const line = `${JSON.stringify(entry)}\n`;
  safeConsoleLog(`[${normalizedLevel.toUpperCase()}] ${message}`, meta.error ? meta.error : '');
  fs.appendFile(getLogPath(normalizedLevel, now), line, (error) => {
    if (error) {
      safeConsoleError('Failed to write log:', error);
    }
  });
};

module.exports = {
  info: (message, meta) => writeLog(LEVELS.info, message, meta),
  warn: (message, meta) => writeLog(LEVELS.warn, message, meta),
  error: (message, meta) => writeLog(LEVELS.error, message, meta),
  debug: (message, meta) => writeLog(LEVELS.debug, message, meta),
  request: (message, meta) => writeLog(LEVELS.request, message, meta),
  device: (message, meta) => writeLog(LEVELS.device, message, meta),
  payment: (message, meta) => writeLog(LEVELS.payment, message, meta),
  writeLog,
};

