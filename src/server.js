const http = require('http');
const fs = require('fs');
const path = require('path');
const { port, updateIntervalMs, serviceFeePercent, symbol } = require('./config');
const pricingService = require('./pricingService');

const publicDir = path.join(__dirname, '..', 'public');

pricingService.start();

function serveStatic(req, res) {
  const reqUrl = req.url || '/';
  let filePath = reqUrl.split('?')[0];
  if (filePath === '/' || filePath === '') filePath = '/index.html';
  const safePath = path.normalize(filePath).replace(/^\/+/, '');
  const absolute = path.join(publicDir, safePath);

  if (!absolute.startsWith(publicDir)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return true;
  }

  try {
    const stat = fs.statSync(absolute);
    if (stat.isFile()) {
      const ext = path.extname(absolute).toLowerCase();
      const type = ext === '.html' ? 'text/html; charset=utf-8'
        : ext === '.css' ? 'text/css; charset=utf-8'
        : ext === '.js' ? 'application/javascript; charset=utf-8'
        : 'application/octet-stream';
      res.statusCode = 200;
      res.setHeader('Content-Type', type);
      fs.createReadStream(absolute).pipe(res);
      return true;
    }
  } catch (_) {
    // fallthrough
  }
  return false;
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  if (method === 'GET' && url && (url === '/price' || url.startsWith('/price'))) {
    const snapshot = pricingService.getSnapshot();

    if (!snapshot) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ status: 'unavailable', reason: 'price not ready yet' }));
      return;
    }

    const adjustedBid = Number(snapshot.adjustedBid.toFixed(8));
    const adjustedAsk = Number(snapshot.adjustedAsk.toFixed(8));
    const average = Number(snapshot.average.toFixed(8));

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({
      symbol: snapshot.symbol,
      source: snapshot.source,
      providerBaseUrl: snapshot.providerBaseUrl,
      bid: snapshot.bid,
      ask: snapshot.ask,
      adjustedBid,
      adjustedAsk,
      average,
      feePercent: snapshot.feePercent,
      updatedAt: snapshot.asOf,
      intervalMs: updateIntervalMs,
    }));
    return;
  }

  if (method === 'GET' && url && url.startsWith('/health')) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const snapshot = pricingService.getSnapshot();
    res.end(JSON.stringify({ ok: true, hasPrice: Boolean(snapshot) }));
    return;
  }

  // static files
  if (method === 'GET') {
    const served = serveStatic(req, res);
    if (served) return;
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(port, () => {
  console.log(
    `BTC price service listening on port ${port}. symbol=${symbol}, feePercent=${serviceFeePercent}, intervalMs=${updateIntervalMs}`
  );
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
process.on('SIGINT', () => server.close(() => process.exit(0)));
