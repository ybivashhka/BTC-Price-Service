const { fetchBookTicker } = require('./binanceClient');
const { updateIntervalMs, serviceFeePercent, symbol, binanceBaseUrls, requestTimeoutMs } = require('./config');

const feeRate = serviceFeePercent / 100; // convert percent to decimal rate

let latest = null; // last computed snapshot
let timer = null;

function computeAdjustedPrices(bid, ask, feeRateDecimal) {
  const adjustedBid = bid * (1 - feeRateDecimal);
  const adjustedAsk = ask * (1 + feeRateDecimal);
  const average = (adjustedBid + adjustedAsk) / 2;
  return { adjustedBid, adjustedAsk, average };
}

async function refreshOnce() {
  const { bid, ask, baseUrl } = await fetchBookTicker({ baseUrls: binanceBaseUrls, symbol, timeoutMs: requestTimeoutMs });
  const computed = computeAdjustedPrices(bid, ask, feeRate);

  latest = {
    symbol,
    source: 'binance',
    providerBaseUrl: baseUrl,
    bid,
    ask,
    adjustedBid: computed.adjustedBid,
    adjustedAsk: computed.adjustedAsk,
    average: computed.average,
    feePercent: serviceFeePercent,
    feeRate,
    asOf: new Date().toISOString(),
  };

  return latest;
}

function start() {
  if (timer) return; // already started

  const runner = async () => {
    try {
      await refreshOnce();
      console.log(`[pricingService] Price updated: ${latest?.average?.toFixed(2)} USDT`);
    } catch (error) {
      const errorMsg = error && error.message ? error.message : String(error);
      console.error(`[pricingService] refresh error: ${errorMsg}`);
    }
  };

  console.log(`[pricingService] Starting price updates every ${updateIntervalMs}ms`);
  // trigger immediately
  runner();
  // schedule periodic refresh
  timer = setInterval(runner, updateIntervalMs);
}

function stop() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function getSnapshot() {
  return latest;
}

module.exports = { start, stop, getSnapshot, refreshOnce };
