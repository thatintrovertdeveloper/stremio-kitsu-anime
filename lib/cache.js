import cacheManager from 'cache-manager';
import fsStore from 'cache-manager-fs';

const GLOBAL_KEY_PREFIX = 'stremio-kitsu';
const META_KEY_PREFIX = `${GLOBAL_KEY_PREFIX}|meta`;
const CATALOG_KEY_PREFIX = `${GLOBAL_KEY_PREFIX}|catalog`;
const IMAGES_KEY_PREFIX = `${GLOBAL_KEY_PREFIX}|images`;
const ID_MAPPING_KEY_PREFIX = `${GLOBAL_KEY_PREFIX}|id_mapping`;

const META_TTL = process.env.META_TTL || 24 * 60 * 60;
const CATALOG_TTL = process.env.CATALOG_TTL || 24 * 60 * 60;
const IMAGES_TTL = 14 * 24 * 60 * 60;
const IMAGES_NON_EN_TTL = 4 * 24 * 60 * 60;
const IMAGES_NULL_TTL = 2 * 24 * 60 * 60;

const NO_CACHE = process.env.NO_CACHE || false;

const cache = initiateCache();

function initiateCache() {
  if (NO_CACHE) {
    return null;
  }
  return cacheManager.caching({
    store: fsStore,
    options: {
      path: 'diskcache',
      ttl: META_TTL,
      maxsize: 1000 * 1000 * 1000,
      preventfill: true
    },
    ttl: META_TTL,
    ignoreCacheErrors: true
  });
}

function cacheWrap(key, method, options) {
  if (NO_CACHE || !cache) {
    return method();
  }
  return cache.wrap(key, method, options);
}

function cacheWrapCatalog(id, method) {
  return cacheWrap(`${CATALOG_KEY_PREFIX}:${id}`, method, { ttl: CATALOG_TTL });
}

function cacheWrapMeta(id, method) {
  return cacheWrap(`${META_KEY_PREFIX}:${id}`, method, { ttl: META_TTL });
}

function cacheWrapImages(id, method) {
  const ttl = (images) => {
    if (images.logoLang === 'en') return IMAGES_TTL;
    if (images.logoLang || images.logo) return IMAGES_NON_EN_TTL;
    return IMAGES_NULL_TTL;
  }
  return cacheWrap(`${IMAGES_KEY_PREFIX}:${id}`, method, { ttl });
}

function cacheWrapIdMapping(id, method) {
  return cacheWrap(`${ID_MAPPING_KEY_PREFIX}:${id}`, method, { ttl: IMAGES_TTL });
}

export { cacheWrapCatalog, cacheWrapMeta, cacheWrapImages, cacheWrapIdMapping };
