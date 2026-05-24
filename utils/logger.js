// Thin console wrapper for consistent, timestamped log output across the suite.

const stamp = () => new Date().toISOString();

const logger = {
  info: (msg, ...rest) => console.log(`[${stamp()}] [INFO]  ${msg}`, ...rest),
  warn: (msg, ...rest) => console.warn(`[${stamp()}] [WARN]  ${msg}`, ...rest),
  error: (msg, ...rest) => console.error(`[${stamp()}] [ERROR] ${msg}`, ...rest),
};

module.exports = logger;
