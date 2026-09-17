const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const getTimestamp = () => new Date().toISOString();

const logger = {
  info: (message, meta = {}) => {
    const log = `[${getTimestamp()}] INFO: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`;
    console.log(log);
  },
  error: (message, meta = {}) => {
    const log = `[${getTimestamp()}] ERROR: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`;
    console.error(log);
  },
  warn: (message, meta = {}) => {
    const log = `[${getTimestamp()}] WARN: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`;
    console.warn(log);
  },
  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
      const log = `[${getTimestamp()}] DEBUG: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`;
      console.log(log);
    }
  },
};

module.exports = logger;
