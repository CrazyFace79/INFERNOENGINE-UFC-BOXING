import logger from './logger';

class Cache {
  constructor(defaultTtl = 5 * 60 * 1000) { // 5 minutes
    this.cache = new Map();
    this.defaultTtl = defaultTtl;
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) {
      return null;
    }
    if (Date.now() > item.expires) {
      this.cache.delete(key);
      logger.debug(`Cache expired for key: ${key}`);
      return null;
    }
    logger.debug(`Cache hit for key: ${key}`);
    return item.value;
  }

  set(key, value, ttl = this.defaultTtl) {
    const expires = Date.now() + ttl;
    this.cache.set(key, { value, expires });
    logger.debug(`Cache set for key: ${key} with TTL: ${ttl}ms`);
  }

  delete(key) {
    this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
    logger.info('Cache cleared.');
  }
}

export const appCache = new Cache();export const cache = appCache;
