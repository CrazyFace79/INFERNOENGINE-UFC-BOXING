import config from '@/config/appConfig';

const LOG_LEVELS = {
  debug: 1,
  info: 2,
  warn: 3,
  error: 4,
  silent: 5,
};

const currentLevel = LOG_LEVELS[config.logLevel] || LOG_LEVELS.info;
const prefix = '[GodMode]';

const logger = {
  debug: (...args) => {
    if (currentLevel <= LOG_LEVELS.debug) {
      console.log(prefix, ...args);
    }
  },
  info: (...args) => {
    if (currentLevel <= LOG_LEVELS.info) {
      console.info(prefix, ...args);
    }
  },
  warn: (...args) => {
    if (currentLevel <= LOG_LEVELS.warn) {
      console.warn(prefix, ...args);
    }
  },
  error: (...args) => {
    if (currentLevel <= LOG_LEVELS.error) {
      console.error(prefix, ...args);
    }
  },
};

export default logger;