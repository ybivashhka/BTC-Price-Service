const el = {
  provider: document.getElementById('provider'),
  updated: document.getElementById('updated'),
  bid: document.getElementById('bid'),
  ask: document.getElementById('ask'),
  avg: document.getElementById('avg'),
  rawBid: document.getElementById('rawBid'),
  rawAsk: document.getElementById('rawAsk'),
  fee: document.getElementById('fee'),
  interval: document.getElementById('interval'),
};

function formatNumber(n) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 }).format(n);
}

async function fetchPrice() {
  const res = await fetch('/price', { cache: 'no-store' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

async function update() {
  try {
    const data = await fetchPrice();
    el.provider.textContent = data.providerBaseUrl || data.source || '';
    el.updated.textContent = new Date(data.updatedAt).toLocaleString();

    el.bid.textContent = formatNumber(data.adjustedBid);
    el.ask.textContent = formatNumber(data.adjustedAsk);
    el.avg.textContent = formatNumber(data.average);

    el.rawBid.textContent = formatNumber(data.bid);
    el.rawAsk.textContent = formatNumber(data.ask);
    el.fee.textContent = (data.feePercent || 0) + '%';
    el.interval.textContent = (data.intervalMs || 0) + ' ms';
  } catch (e) {
    el.updated.textContent = 'Ошибка обновления';
    console.error(e);
  }
}

update();
setInterval(update, 10000);
