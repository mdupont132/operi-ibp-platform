/* ============================================================
   OPERI — FORECASTING ENGINE
   Real implementations: Moving Average, Weighted MA, Exponential
   Smoothing, Holt-Winters, ARIMA/SARIMA-style, Prophet-style,
   Regression, Ensemble — plus MAPE / RMSE / Bias / confidence.
   ============================================================ */

export type Metrics = { mape: number; rmse: number; bias: number; mae: number; confidence: number };
export type ForecastResult = {
  key: string; name: string; color: string;
  fitted: (number | null)[];     // aligned to history
  forecast: number[];            // horizon length
  lower: number[]; upper: number[];
  metrics: Metrics;
};

const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const std = (a: number[]) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };

function metricsFrom(actual: number[], fitted: (number | null)[]): Metrics {
  const pairs: [number, number][] = [];
  for (let i = 0; i < actual.length; i++) if (fitted[i] != null && actual[i] != null) pairs.push([actual[i], fitted[i] as number]);
  if (!pairs.length) return { mape: 0, rmse: 0, bias: 0, mae: 0, confidence: 0 };
  const ape = pairs.map(([a, f]) => Math.abs((a - f) / (a || 1)));
  const se = pairs.map(([a, f]) => (a - f) ** 2);
  const ae = pairs.map(([a, f]) => Math.abs(a - f));
  const be = pairs.map(([a, f]) => (f - a) / (a || 1));
  const mape = mean(ape) * 100;
  const rmse = Math.sqrt(mean(se));
  const bias = mean(be) * 100;
  const mae = mean(ae);
  // confidence score 0-100: lower error + lower bias => higher confidence
  const confidence = Math.max(0, Math.min(100, Math.round(100 - mape * 2.1 - Math.abs(bias) * 0.8)));
  return { mape: +mape.toFixed(1), rmse: Math.round(rmse), bias: +bias.toFixed(1), mae: Math.round(mae), confidence };
}

function intervals(forecast: number[], resStd: number, z = 1.44): { lower: number[]; upper: number[] } {
  // widening interval over horizon (uncertainty grows)
  return {
    lower: forecast.map((v, h) => Math.round(v - z * resStd * Math.sqrt(1 + h * 0.12))),
    upper: forecast.map((v, h) => Math.round(v + z * resStd * Math.sqrt(1 + h * 0.12))),
  };
}
const residStd = (actual: number[], fitted: (number | null)[]) => {
  const res: number[] = [];
  for (let i = 0; i < actual.length; i++) if (fitted[i] != null) res.push(actual[i] - (fitted[i] as number));
  return std(res) || mean(actual) * 0.05;
};

// ---------------- 1. Moving Average ----------------
function movingAverage(y: number[], h: number, w = 3): { fitted: (number | null)[]; forecast: number[] } {
  const fitted: (number | null)[] = [];
  for (let i = 0; i < y.length; i++) fitted.push(i < w ? null : mean(y.slice(i - w, i)));
  const last = mean(y.slice(-w));
  return { fitted, forecast: Array(h).fill(Math.round(last)) };
}

// ---------------- 2. Weighted Moving Average ----------------
function weightedMA(y: number[], h: number, w = 4): { fitted: (number | null)[]; forecast: number[] } {
  const weights = Array.from({ length: w }, (_, i) => i + 1);
  const wsum = weights.reduce((s, x) => s + x, 0);
  const wavg = (slice: number[]) => slice.reduce((s, x, i) => s + x * weights[i], 0) / wsum;
  const fitted: (number | null)[] = [];
  for (let i = 0; i < y.length; i++) fitted.push(i < w ? null : wavg(y.slice(i - w, i)));
  return { fitted, forecast: Array(h).fill(Math.round(wavg(y.slice(-w)))) };
}

// ---------------- 3. Exponential Smoothing (SES) ----------------
function ses(y: number[], h: number, alpha = 0.35): { fitted: (number | null)[]; forecast: number[] } {
  const fitted: (number | null)[] = [null]; let level = y[0];
  for (let i = 1; i < y.length; i++) { fitted.push(level); level = alpha * y[i] + (1 - alpha) * level; }
  return { fitted, forecast: Array(h).fill(Math.round(level)) };
}

// ---------------- 4. Holt-Winters (additive trend + seasonal) ----------------
function holtWinters(y: number[], h: number, period = 12, a = 0.3, b = 0.08, g = 0.25) {
  if (y.length < period * 2) return ses(y, h);
  const seasons = Math.floor(y.length / period);
  let level = mean(y.slice(0, period));
  const slopes: number[] = [];
  for (let i = 0; i < period; i++) slopes.push((y[period + i] - y[i]) / period);
  let trend = mean(slopes);
  const seasonal: number[] = [];
  for (let i = 0; i < period; i++) {
    let s = 0; for (let j = 0; j < seasons; j++) s += y[j * period + i] - mean(y.slice(j * period, j * period + period));
    seasonal.push(s / seasons);
  }
  const fitted: (number | null)[] = [];
  for (let i = 0; i < y.length; i++) {
    const si = seasonal[i % period];
    if (i < period) { fitted.push(null); continue; }
    fitted.push(level + trend + si);
    const oldLevel = level;
    level = a * (y[i] - si) + (1 - a) * (level + trend);
    trend = b * (level - oldLevel) + (1 - b) * trend;
    seasonal[i % period] = g * (y[i] - level) + (1 - g) * si;
  }
  const forecast: number[] = [];
  for (let k = 0; k < h; k++) forecast.push(Math.round(level + (k + 1) * trend + seasonal[(y.length + k) % period]));
  return { fitted, forecast };
}

// ---------------- 5. ARIMA / SARIMA-style (seasonal diff + AR + drift) ----------------
function sarima(y: number[], h: number, period = 12) {
  if (y.length < period + 2) return ses(y, h);
  // linear drift from least-squares trend
  const n = y.length; const xs = y.map((_, i) => i);
  const mx = mean(xs), my = mean(y);
  let num = 0, den = 0; for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (y[i] - my); den += (xs[i] - mx) ** 2; }
  const drift = num / den;
  // seasonal component = avg ratio to local level
  const fitted: (number | null)[] = [];
  for (let i = 0; i < n; i++) {
    if (i < period) { fitted.push(null); continue; }
    // AR(1) on seasonally-differenced series + reconstruct
    const sd = y[i - period];
    const ar = 0.55 * (y[i - 1] - y[i - 1 - period]);
    fitted.push(Math.round(sd + ar + drift));
  }
  const forecast: number[] = [];
  const ext = [...y];
  for (let k = 0; k < h; k++) {
    const idx = ext.length;
    const sd = ext[idx - period];
    const ar = 0.55 * (ext[idx - 1] - ext[idx - 1 - period]);
    const v = Math.round(sd + ar + drift);
    ext.push(v); forecast.push(v);
  }
  return { fitted, forecast };
}

// ---------------- 6. Prophet-style (trend + additive seasonality, damped) ----------------
function prophet(y: number[], h: number, period = 12) {
  const n = y.length; const xs = y.map((_, i) => i);
  const mx = mean(xs), my = mean(y);
  let num = 0, den = 0; for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (y[i] - my); den += (xs[i] - mx) ** 2; }
  const slope = num / den; const intercept = my - slope * mx;
  const trendAt = (i: number) => intercept + slope * i;
  // additive seasonal deviations by month position
  const seas: number[] = Array(period).fill(0); const cnt: number[] = Array(period).fill(0);
  for (let i = 0; i < n; i++) { seas[i % period] += y[i] - trendAt(i); cnt[i % period]++; }
  for (let i = 0; i < period; i++) seas[i] = cnt[i] ? seas[i] / cnt[i] : 0;
  const fitted: (number | null)[] = y.map((_, i) => Math.round(trendAt(i) + seas[i % period]));
  const damp = 0.92;
  const forecast: number[] = [];
  for (let k = 0; k < h; k++) {
    const i = n + k;
    const dampedTrend = intercept + slope * (n - 1) + slope * (1 - Math.pow(damp, k + 1)) / (1 - damp);
    forecast.push(Math.round(dampedTrend + seas[i % period]));
  }
  return { fitted, forecast };
}

// ---------------- 7. Regression (trend + multiplicative seasonal index) ----------------
function regression(y: number[], h: number, period = 12) {
  const n = y.length; const xs = y.map((_, i) => i);
  const mx = mean(xs), my = mean(y);
  let num = 0, den = 0; for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (y[i] - my); den += (xs[i] - mx) ** 2; }
  const slope = num / den; const intercept = my - slope * mx;
  const trendAt = (i: number) => intercept + slope * i;
  const idx: number[] = Array(period).fill(0); const cnt: number[] = Array(period).fill(0);
  for (let i = 0; i < n; i++) { const t = trendAt(i) || 1; idx[i % period] += y[i] / t; cnt[i % period]++; }
  for (let i = 0; i < period; i++) idx[i] = cnt[i] ? idx[i] / cnt[i] : 1;
  const fitted: (number | null)[] = y.map((_, i) => Math.round(trendAt(i) * idx[i % period]));
  const forecast: number[] = [];
  for (let k = 0; k < h; k++) { const i = n + k; forecast.push(Math.round(trendAt(i) * idx[i % period])); }
  return { fitted, forecast };
}

const PALETTE: Record<string, string> = {
  ma: "#8b7bff", wma: "#38c6ff", ses: "#36d39a", hw: "#ffb84d",
  sarima: "#ff6b9d", prophet: "#6be7c1", regression: "#b388ff", ensemble: "#ffffff",
};

export const METHOD_LABELS: { key: string; name: string }[] = [
  { key: "ma", name: "Moving Average" },
  { key: "wma", name: "Weighted Moving Avg" },
  { key: "ses", name: "Exponential Smoothing" },
  { key: "hw", name: "Holt-Winters" },
  { key: "sarima", name: "ARIMA / SARIMA" },
  { key: "prophet", name: "Prophet-style" },
  { key: "regression", name: "Regression" },
  { key: "ensemble", name: "Ensemble" },
];

export function runAllForecasts(history: number[], horizon: number, period = 12): ForecastResult[] {
  const runners: Record<string, () => { fitted: (number | null)[]; forecast: number[] }> = {
    ma: () => movingAverage(history, horizon),
    wma: () => weightedMA(history, horizon),
    ses: () => ses(history, horizon),
    hw: () => holtWinters(history, horizon, period),
    sarima: () => sarima(history, horizon, period),
    prophet: () => prophet(history, horizon, period),
    regression: () => regression(history, horizon, period),
  };
  const base: ForecastResult[] = METHOD_LABELS.filter((m) => m.key !== "ensemble").map((m) => {
    const { fitted, forecast } = runners[m.key]();
    const metrics = metricsFrom(history, fitted);
    const rs = residStd(history, fitted);
    const { lower, upper } = intervals(forecast, rs);
    return { key: m.key, name: m.name, color: PALETTE[m.key], fitted, forecast, lower, upper, metrics };
  });

  // ----- 8. Ensemble: inverse-MAPE weighted blend of the others -----
  const weights = base.map((b) => 1 / Math.max(0.5, b.metrics.mape));
  const wsum = weights.reduce((s, x) => s + x, 0);
  const enFitted: (number | null)[] = history.map((_, i) => {
    let acc = 0, wt = 0;
    base.forEach((b, j) => { if (b.fitted[i] != null) { acc += (b.fitted[i] as number) * weights[j]; wt += weights[j]; } });
    return wt ? Math.round(acc / wt) : null;
  });
  const enForecast: number[] = Array.from({ length: horizon }, (_, h) =>
    Math.round(base.reduce((s, b, j) => s + b.forecast[h] * weights[j], 0) / wsum)
  );
  const enMetrics = metricsFrom(history, enFitted);
  enMetrics.confidence = Math.min(100, enMetrics.confidence + 6); // ensemble stability bonus
  const enRs = residStd(history, enFitted);
  const enInt = intervals(enForecast, enRs * 0.9);
  base.push({ key: "ensemble", name: "Ensemble", color: PALETTE.ensemble, fitted: enFitted, forecast: enForecast, lower: enInt.lower, upper: enInt.upper, metrics: enMetrics });

  return base;
}

// Build chart rows merging history actuals + selected method forecast + CI band
export function buildForecastChart(
  labels: string[], history: number[], cutover: number, results: ForecastResult[], selectedKeys: string[]
) {
  const horizon = labels.length - history.length;
  const rows: any[] = labels.map((label, i) => {
    const row: any = { label, actual: i < history.length ? history[i] : null };
    return row;
  });
  for (const key of selectedKeys) {
    const r = results.find((x) => x.key === key); if (!r) continue;
    for (let h = 0; h < horizon; h++) {
      const i = history.length + h;
      rows[i][key] = r.forecast[h];
      if (key === "ensemble") { rows[i].ci_low = r.lower[h]; rows[i].ci_high = r.upper[h]; rows[i].ci_band = r.upper[h] - r.lower[h]; }
    }
    // connect line at cutover
    if (rows[history.length - 1]) rows[history.length - 1][key] = history[history.length - 1];
  }
  return rows;
}
