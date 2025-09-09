async function fetchBookTicker({ baseUrls, symbol, timeoutMs = 5000 }) {
  if (!Array.isArray(baseUrls) || baseUrls.length === 0) {
    throw new Error('No Binance base URLs provided');
  }

  let lastError = null;
  for (const baseUrl of baseUrls) {
    const url = `${baseUrl}/api/v3/ticker/bookTicker?symbol=${encodeURIComponent(symbol)}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        lastError = new Error(`Binance API error ${response.status} ${response.statusText}: ${text}`);
        continue;
      }

      const data = await response.json();
      if (!data || data.bidPrice === undefined || data.askPrice === undefined) {
        lastError = new Error('Malformed Binance response: missing bidPrice/askPrice');
        continue;
      }

      const bid = Number(data.bidPrice);
      const ask = Number(data.askPrice);
      if (!Number.isFinite(bid) || !Number.isFinite(ask)) {
        lastError = new Error('Invalid bid/ask from Binance');
        continue;
      }

      return { bid, ask, raw: data, baseUrl };
    } catch (error) {
      clearTimeout(timer);
      lastError = error;
      continue;
    }
  }

  const detail = lastError && lastError.message ? lastError.message : String(lastError);
  throw new Error(`Failed to fetch book ticker from all base URLs: ${detail}`);
}

module.exports = { fetchBookTicker };
