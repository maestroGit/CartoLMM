/**
 * bitcoinTreasury.js
 * Módulo Vanilla JS para conectar <section class="metrics-section"> (Bitcoin Treasury)
 * con datos reales en tiempo real (CoinGecko con fallback a Kraken) y caché en sessionStorage.
 */

const COINGECKO_URL =
  'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=eur&include_24hr_change=true';
const KRAKEN_URL = 'https://api.kraken.com/0/public/Ticker?pair=XBTEUR';
const CACHE_KEY = 'cartolmm_btc_treasury_v1';
const CACHE_TTL_MS = 60_000; // 60 segundos
const FETCH_TIMEOUT_MS = 6_000;

function getConfiguredBtcBalance() {
  const fromConfig = window.CartoLMM?.config?.btcTreasuryBalance;
  if (typeof fromConfig === 'number' && Number.isFinite(fromConfig) && fromConfig >= 0) {
    return fromConfig;
  }

  const btcEl = document.getElementById('btc-acumulado');
  const rawAttr = btcEl?.dataset?.btcBalance;
  if (rawAttr !== undefined && rawAttr !== '') {
    const parsed = Number(rawAttr);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return parsed;
    }
  }

  // Valor por defecto cuando no hay saldo remoto configurado (muestra cotización 1 BTC -> EUR)
  return 1;
}

function formatBtcBalance(balance) {
  const decimals = Number.isInteger(balance) ? 4 : 6;
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: 8
  }).format(balance);
}

function formatEurValue(amount) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

function formatChange24h(changePct) {
  if (typeof changePct !== 'number' || !Number.isFinite(changePct)) {
    return '—';
  }
  const sign = changePct > 0 ? '+' : '';
  const formatted = new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(changePct);
  return `${sign}${formatted} %`;
}

function readCache() {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.timestamp !== 'number') return null;
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
    if (typeof parsed.eur !== 'number' || !Number.isFinite(parsed.eur)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(data) {
  try {
    window.sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        eur: data.eur,
        change24h: data.change24h,
        source: data.source,
        timestamp: Date.now()
      })
    );
  } catch {
    // Silencioso si sessionStorage no está disponible
  }
}

async function fetchWithTimeout(url, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    return response;
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchFromCoinGecko() {
  const res = await fetchWithTimeout(COINGECKO_URL);
  if (!res.ok) {
    throw new Error(`CoinGecko HTTP ${res.status}`);
  }
  const json = await res.json();
  const eur = Number(json?.bitcoin?.eur);
  const changeRaw = json?.bitcoin?.eur_24h_change;
  const change24h = typeof changeRaw === 'number' && Number.isFinite(changeRaw) ? changeRaw : null;

  if (!Number.isFinite(eur) || eur <= 0) {
    throw new Error('CoinGecko payload inválido');
  }

  return { eur, change24h, source: 'coingecko' };
}

async function fetchFromKraken() {
  const res = await fetchWithTimeout(KRAKEN_URL);
  if (!res.ok) {
    throw new Error(`Kraken HTTP ${res.status}`);
  }
  const json = await res.json();
  if (Array.isArray(json?.error) && json.error.length > 0) {
    throw new Error(`Kraken API error: ${json.error.join(', ')}`);
  }

  const pairData = json?.result?.XXBTZEUR || json?.result?.XBTEUR;
  const lastPrice = Number(pairData?.c?.[0]);
  const openPrice = Number(pairData?.o);

  if (!Number.isFinite(lastPrice) || lastPrice <= 0) {
    throw new Error('Kraken payload inválido');
  }

  let change24h = null;
  if (Number.isFinite(openPrice) && openPrice > 0) {
    change24h = ((lastPrice - openPrice) / openPrice) * 100;
  }

  return { eur: lastPrice, change24h, source: 'kraken' };
}

async function fetchBtcMarketData() {
  const cached = readCache();
  if (cached) {
    return cached;
  }

  try {
    const cgData = await fetchFromCoinGecko();
    writeCache(cgData);
    return cgData;
  } catch {
    // Fallback silencioso a Kraken (ej. rate limit 429 o error de red)
    const krakenData = await fetchFromKraken();
    writeCache(krakenData);
    return krakenData;
  }
}

function renderBitcoinTreasury(marketData) {
  const btcEl = document.getElementById('btc-acumulado');
  const eurEl = document.getElementById('valor-eur');
  const changeEl = document.getElementById('btc-change');

  const btcBalance = getConfiguredBtcBalance();

  if (btcEl) {
    btcEl.textContent = formatBtcBalance(btcBalance);
  }

  if (eurEl && marketData && Number.isFinite(marketData.eur)) {
    const totalEur = btcBalance * marketData.eur;
    eurEl.textContent = formatEurValue(totalEur);
  }

  if (changeEl && marketData) {
    const change = marketData.change24h;
    changeEl.textContent = formatChange24h(change);
    changeEl.classList.remove('btc-change--positive', 'btc-change--negative', 'btc-change--neutral');

    if (typeof change === 'number' && Number.isFinite(change)) {
      if (change > 0) {
        changeEl.classList.add('btc-change--positive');
      } else if (change < 0) {
        changeEl.classList.add('btc-change--negative');
      } else {
        changeEl.classList.add('btc-change--neutral');
      }
    } else {
      changeEl.classList.add('btc-change--neutral');
    }
  }
}

async function updateBitcoinTreasury() {
  try {
    const data = await fetchBtcMarketData();
    renderBitcoinTreasury(data);
  } catch {
    // Manejo de errores silencioso: no bloquear el renderizado del mapa ni la UI
    const btcEl = document.getElementById('btc-acumulado');
    if (btcEl && btcEl.textContent.trim() === '-') {
      btcEl.textContent = formatBtcBalance(getConfiguredBtcBalance());
    }
  }
}

function initBitcoinTreasury() {
  updateBitcoinTreasury();

  window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      updateBitcoinTreasury();
    }
  }, CACHE_TTL_MS);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBitcoinTreasury);
} else {
  initBitcoinTreasury();
}

export { updateBitcoinTreasury, getConfiguredBtcBalance };
