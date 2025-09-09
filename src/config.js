const DEFAULT_PORT = 3000;
const DEFAULT_UPDATE_INTERVAL_MS = 10000; // 10 seconds
const DEFAULT_SERVICE_FEE_PERCENT = 0.01; // 0.01%
const DEFAULT_SYMBOL = 'BTCUSDT';
const DEFAULT_BINANCE_BASE_URL = 'https://api.binance.com';
const DEFAULT_BINANCE_BASE_URLS = [
  'https://api.binance.com',
  'https://api1.binance.com',
  'https://api2.binance.com',
  'https://api3.binance.com',
];
const DEFAULT_REQUEST_TIMEOUT_MS = 5000;

function parseNumberEnv(name, defaultValue) {
  const rawValue = process.env[name];
  if (rawValue === undefined || rawValue === '') return defaultValue;
  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed)) return defaultValue;
  return parsed;
}

const port = parseNumberEnv('PORT', DEFAULT_PORT);

let updateIntervalMs = parseNumberEnv('UPDATE_INTERVAL_MS', NaN);
if (!Number.isFinite(updateIntervalMs)) {
  const seconds = parseNumberEnv('UPDATE_INTERVAL_SECONDS', NaN);
  updateIntervalMs = Number.isFinite(seconds) ? seconds * 1000 : DEFAULT_UPDATE_INTERVAL_MS;
}

const serviceFeePercent = parseNumberEnv('SERVICE_FEE_PERCENT', DEFAULT_SERVICE_FEE_PERCENT);
const symbol = process.env.SYMBOL || DEFAULT_SYMBOL;
const binanceBaseUrl = process.env.BINANCE_BASE_URL || DEFAULT_BINANCE_BASE_URL;

let binanceBaseUrls;
if (process.env.BINANCE_BASE_URLS && process.env.BINANCE_BASE_URLS.trim().length > 0) {
  binanceBaseUrls = process.env.BINANCE_BASE_URLS
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
} else if (process.env.BINANCE_BASE_URL) {
  binanceBaseUrls = [binanceBaseUrl];
} else {
  binanceBaseUrls = DEFAULT_BINANCE_BASE_URLS.slice();
}

const requestTimeoutMs = parseNumberEnv('REQUEST_TIMEOUT_MS', DEFAULT_REQUEST_TIMEOUT_MS);

module.exports = {
  port,
  updateIntervalMs,
  serviceFeePercent,
  symbol,
  binanceBaseUrl,
  binanceBaseUrls,
  requestTimeoutMs,
};
