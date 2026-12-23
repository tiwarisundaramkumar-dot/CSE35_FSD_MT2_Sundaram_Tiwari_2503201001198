const {
  DUMMYJSON_BASE_URL,
  CACHE_TTL_MS,
  FETCH_TIMEOUT_MS,
} = require('../config/constants');

const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  cache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (response.status === 404) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      throw error;
    }

    if (!response.ok) {
      const error = new Error(`Upstream product service returned status ${response.status}`);
      error.statusCode = 502;
      throw error;
    }

    return await response.json();
  } catch (err) {
    if (err.statusCode) throw err;
    if (err.name === 'AbortError') {
      const error = new Error('Timed out while fetching products from DummyJSON');
      error.statusCode = 504;
      throw error;
    }
    const error = new Error(`Unable to reach product database: ${err.message}`);
    error.statusCode = 502;
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Fetch all products from DummyJSON (optionally supports limit & skip).
 */
async function getAllProducts({ limit, skip } = {}) {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set('limit', String(limit));
  if (skip !== undefined) params.set('skip', String(skip));
  const queryString = params.toString();
  const url = `${DUMMYJSON_BASE_URL}/products${queryString ? `?${queryString}` : '?limit=30'}`;

  const cacheKey = `all:${url}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const data = await fetchJson(url);
  setCached(cacheKey, data);
  return data;
}

/**
 * Search products by query string via DummyJSON.
 */
async function searchProducts(query) {
  const trimmed = String(query || '').trim();
  if (!trimmed) {
    return getAllProducts();
  }

  const url = `${DUMMYJSON_BASE_URL}/products/search?q=${encodeURIComponent(trimmed)}`;
  const cacheKey = `search:${trimmed.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const data = await fetchJson(url);
  setCached(cacheKey, data);
  return data;
}

/**
 * Fetch a single product by numeric ID from DummyJSON.
 */
async function getProductById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const error = new Error('Product ID must be a positive integer');
    error.statusCode = 400;
    throw error;
  }

  const cacheKey = `product:${numericId}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const product = await fetchJson(`${DUMMYJSON_BASE_URL}/products/${numericId}`);
  setCached(cacheKey, product);
  return product;
}

module.exports = {
  getAllProducts,
  searchProducts,
  getProductById,
};
