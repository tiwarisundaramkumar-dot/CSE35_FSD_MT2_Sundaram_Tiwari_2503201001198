const PORT = Number(process.env.PORT) || 5000;
const DUMMYJSON_BASE_URL = process.env.DUMMYJSON_BASE_URL || 'https://dummyjson.com';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '';

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const FETCH_TIMEOUT_MS = 10_000; // 10 seconds

const TAX_RATE = 0.10; // 10% estimated tax
const FREE_SHIPPING_THRESHOLD = 100; // Free shipping on orders >= $100
const STANDARD_SHIPPING_FEE = 9.99;

module.exports = {
  PORT,
  DUMMYJSON_BASE_URL,
  CLIENT_ORIGIN,
  CACHE_TTL_MS,
  FETCH_TIMEOUT_MS,
  TAX_RATE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
};
