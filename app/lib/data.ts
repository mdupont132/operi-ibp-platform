/* ============================================================
   OPERI — MASTER FICTIONAL DATASET
   Helios Industries: a fully fictional, diversified manufacturer of
   consumer & industrial products (appliances, tools, equipment,
   electronics). All names, places, and numbers are invented for
   demonstration only.
   ============================================================ */

// ---- Seeded PRNG (deterministic so SSR === CSR and builds are stable) ----
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20260529);
const rand = (lo: number, hi: number) => lo + (hi - lo) * rnd();
const randi = (lo: number, hi: number) => Math.floor(rand(lo, hi + 1));
const pick = <T,>(arr: T[]) => arr[randi(0, arr.length - 1)];

// ---------------------------------------------------------------
export const COMPANY = {
  name: "Helios Industries",
  tagline: "Connected Planning Platform",
  fyRevenue: 2.46e9, // $2.46B
  fyRevenueLabel: "$2.46B",
  plants: 8,
  skus: 1840,
  customers: 612,
  suppliers: 224,
  employees: 6420,
  region: "Continental operations · 8 sites",
};

// ---- Time axis: 36 months history + 12 months plan horizon ----
const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
export type MonthPoint = { idx: number; label: string; year: number; month: number; isForecast: boolean };
export const MONTHS: MonthPoint[] = (() => {
  const out: MonthPoint[] = [];
  let y = 2023, m = 5; // June 2023 (0-based month 5)
  for (let i = 0; i < 48; i++) {
    const isForecast = y > 2026 || (y === 2026 && m >= 5);
    out.push({ idx: i, label: `${MONTH_NAMES[m]} '${String(y).slice(2)}`, year: y, month: m, isForecast });
    m++; if (m > 11) { m = 0; y++; }
  }
  return out;
})();
export const HIST_CUTOVER = MONTHS.findIndex((p) => p.isForecast);

// ---------------------------------------------------------------
// Product families (industry-generic categories, fictional economics)
export type Family = {
  id: string; name: string; share: number; baseUnits: number; seasonalAmp: number;
  seasonalPeak: number; trend: number; volatility: number; price: number; grossMargin: number;
  makeType: "MTS" | "MTO" | "CTO"; abc: string;
};
export const FAMILIES: Family[] = [
  { id: "CS", name: "Home Appliances",     share: 0.34, baseUnits: 42000, seasonalAmp: 0.22, seasonalPeak: 6, trend: 0.012, volatility: 0.07, price: 1840, grossMargin: 0.215, makeType: "MTS", abc: "A" },
  { id: "AC", name: "Power Tools",         share: 0.21, baseUnits: 26000, seasonalAmp: 0.16, seasonalPeak: 5, trend: 0.018, volatility: 0.12, price: 2120, grossMargin: 0.182, makeType: "MTS", abc: "A" },
  { id: "IP", name: "Outdoor Equipment",   share: 0.16, baseUnits: 9800,  seasonalAmp: 0.28, seasonalPeak: 7, trend: 0.026, volatility: 0.16, price: 4360, grossMargin: 0.318, makeType: "CTO", abc: "B" },
  { id: "SF", name: "Smart Electronics",   share: 0.12, baseUnits: 5400,  seasonalAmp: 0.10, seasonalPeak: 4, trend: 0.031, volatility: 0.14, price: 6180, grossMargin: 0.372, makeType: "MTO", abc: "B" },
  { id: "PC", name: "Packaging & Supplies", share: 0.11, baseUnits: 31000, seasonalAmp: 0.06, seasonalPeak: 11, trend: 0.006, volatility: 0.05, price: 640,  grossMargin: 0.158, makeType: "MTS", abc: "A" },
  { id: "MM", name: "Replacement Parts",   share: 0.06, baseUnits: 14000, seasonalAmp: 0.05, seasonalPeak: 3, trend: 0.004, volatility: 0.27, price: 290, grossMargin: 0.256, makeType: "MTS", abc: "C" },
];
export const familyById = (id: string) => FAMILIES.find((f) => f.id === id)!;

// ---------------------------------------------------------------
// Manufacturing network (8 fully fictional facilities)
export type Plant = {
  id: string; name: string; region: string; role: string; families: string[];
  capacity: number; util: number; headcount: number; otPct: number; serviceLevel: number;
  status: "healthy" | "watch" | "risk"; lat: number; lng: number;
};
export const PLANTS: Plant[] = [
  { id: "CDF", name: "Cedar Forge",   region: "Central",   role: "Flagship assembly plant + HQ ops", families: ["CS","SF"],    capacity: 100, util: 0.91, headcount: 1180, otPct: 0.124, serviceLevel: 0.982, status: "watch",   lat: 38, lng: 28 },
  { id: "IRV", name: "Ironvale",      region: "North",     role: "High-volume appliance assembly", families: ["CS","AC"],      capacity: 100, util: 0.88, headcount: 940,  otPct: 0.098, serviceLevel: 0.975, status: "healthy", lat: 22, lng: 40 },
  { id: "SMW", name: "Saltmarsh Works", region: "Gulf",    role: "Export & final finishing",       families: ["SF","PC"],      capacity: 100, util: 0.79, headcount: 760,  otPct: 0.071, serviceLevel: 0.969, status: "healthy", lat: 70, lng: 30 },
  { id: "KSP", name: "Kestrel Park",  region: "South",     role: "Outdoor equipment fabrication",  families: ["IP"],           capacity: 100, util: 0.94, headcount: 680,  otPct: 0.156, serviceLevel: 0.961, status: "risk",    lat: 60, lng: 52 },
  { id: "GRB", name: "Maple Hollow",  region: "East",      role: "Distribution + light assembly",  families: ["PC","MM"],      capacity: 100, util: 0.72, headcount: 540,  otPct: 0.052, serviceLevel: 0.984, status: "healthy", lat: 30, lng: 74 },
  { id: "CPL", name: "Copperline",    region: "Mountain",  role: "Power tools & components",       families: ["AC","IP"],      capacity: 100, util: 0.86, headcount: 720,  otPct: 0.118, serviceLevel: 0.972, status: "watch",   lat: 46, lng: 18 },
  { id: "NRG", name: "Harlow Bend",   region: "North",     role: "High-volume standard products",  families: ["CS","PC"],      capacity: 100, util: 0.83, headcount: 880,  otPct: 0.084, serviceLevel: 0.978, status: "healthy", lat: 18, lng: 60 },
  { id: "BRF", name: "Brightfield",   region: "West",      role: "New / flex capacity (ramping)",  families: ["IP","SF"],      capacity: 100, util: 0.64, headcount: 720,  otPct: 0.061, serviceLevel: 0.958, status: "watch",   lat: 52, lng: 8 },
];
export const plantById = (id: string) => PLANTS.find((p) => p.id === id)!;

// ---------------------------------------------------------------
// Demand time-series generator (trend + seasonality + noise), deterministic.
export type Series = { actual: (number | null)[]; planLabel?: string };
function genFamilySeries(f: Family): { units: number[]; isFc: boolean[] } {
  const units: number[] = []; const isFc: boolean[] = [];
  for (const mp of MONTHS) {
    const t = mp.idx;
    const trend = Math.pow(1 + f.trend, t / 12);
    const season = 1 + f.seasonalAmp * Math.sin(((mp.month - f.seasonalPeak) / 12) * Math.PI * 2);
    const noise = 1 + (rnd() - 0.5) * 2 * f.volatility * (mp.isForecast ? 0.35 : 1);
    units.push(Math.round(f.baseUnits * trend * season * noise));
    isFc.push(mp.isForecast);
  }
  return { units, isFc };
}
export const FAMILY_SERIES: Record<string, { units: number[]; isFc: boolean[] }> = Object.fromEntries(
  FAMILIES.map((f) => [f.id, genFamilySeries(f)])
);

// Total demand series (units) and revenue series ($)
export const TOTAL_UNITS: number[] = MONTHS.map((_, i) =>
  FAMILIES.reduce((s, f) => s + FAMILY_SERIES[f.id].units[i], 0)
);
export const TOTAL_REVENUE: number[] = MONTHS.map((_, i) =>
  FAMILIES.reduce((s, f) => s + FAMILY_SERIES[f.id].units[i] * f.price, 0)
);

// Demand waterfall (statistical -> overrides -> promo -> consensus) for current plan month
export const DEMAND_WATERFALL = [
  { stage: "Statistical", value: 100.0 },
  { stage: "Planner overrides", value: 3.2 },
  { stage: "Promotions", value: 4.8 },
  { stage: "Sales intelligence", value: 2.1 },
  { stage: "Consensus", value: 110.1 },
];

// ---------------------------------------------------------------
// Customers (fictional)
const CUST_NAMES = ["Vanguard Retail Group","Meridian Stores Co","Aster Wholesale","Northwind OEM","Bluepeak Industries",
  "Cobalt Distribution","Driftwood Outlets","Evermark Systems","Falcon Ridge Mfg","Greythorn Components",
  "Halcyon Home Centers","Ironwood Assemblies","Juniper Trading","Kelvin Engineering","Lumen Industrial"];
export type Customer = { id: string; name: string; channel: string; region: string; revenue: number; share: number; service: number; risk: "low"|"med"|"high" };
export const CUSTOMERS: Customer[] = CUST_NAMES.map((name, i) => {
  const revenue = Math.round(rand(18, 142)) * 1e6;
  return {
    id: `C${100 + i}`, name,
    channel: pick(["OEM","Distribution","Direct","Export"]),
    region: pick(["Central","North","South","East","West","Gulf"]),
    revenue, share: 0, service: +(rand(0.93, 0.995)).toFixed(3),
    risk: (rnd() < 0.18 ? "high" : rnd() < 0.4 ? "med" : "low") as any,
  };
}).sort((a, b) => b.revenue - a.revenue);
{ const tot = CUSTOMERS.reduce((s, c) => s + c.revenue, 0); CUSTOMERS.forEach((c) => (c.share = c.revenue / tot)); }

// ---------------------------------------------------------------
// Suppliers (fictional)
const SUP_NAMES = ["Atlas Components Co","Brightline Motors","Cinder Metalworks","Dunmore Plastics","Estuary Castings",
  "Forge & Press","Granfield Electronics","Hollowmere Hardware","Indigo Polymers","Junction Supply",
  "Karst Fasteners","Lattice Components","Mistral Packaging","Norden Wiring"];
export type Supplier = { id: string; name: string; category: string; leadTime: number; reliability: number; spend: number; risk: number; single: boolean };
export const SUPPLIERS: Supplier[] = SUP_NAMES.map((name, i) => {
  const reliability = +(rand(0.78, 0.99)).toFixed(3);
  const leadTime = randi(2, 11);
  const single = rnd() < 0.28;
  const spend = Math.round(rand(6, 88)) * 1e6;
  const risk = Math.round(
    (1 - reliability) * 55 + (leadTime / 11) * 25 + (single ? 18 : 4) + rand(0, 6)
  );
  return { id: `S${200 + i}`, name, category: pick(["Metal parts","Motors & drives","Electronics","Packaging","Components","Consumables"]), leadTime, reliability, spend, risk, single };
}).sort((a, b) => b.risk - a.risk);

// ---------------------------------------------------------------
// Products / SKUs (representative sample, derived from families)
export type Product = { sku: string; name: string; family: string; plant: string; price: number; margin: number; abc: string; xyz: string; status: string };
export const PRODUCTS: Product[] = (() => {
  const out: Product[] = []; let n = 1000;
  for (const f of FAMILIES) {
    const count = Math.max(6, Math.round(f.share * 36));
    for (let i = 0; i < count; i++) {
      const plant = pick(f === undefined ? PLANTS : PLANTS.filter((p) => p.families.includes(f.id)));
      out.push({
        sku: `${f.id}-${n++}`, name: `${f.name} ${pick(["Pro","Max","Standard","HD","Lite","Plus"])} ${randi(100,990)}`,
        family: f.id, plant: plant.id, price: Math.round(f.price * rand(0.7, 1.3)),
        margin: +(f.grossMargin * rand(0.8, 1.25)).toFixed(3),
        abc: rnd() < 0.2 ? "A" : rnd() < 0.55 ? "B" : "C",
        xyz: rnd() < 0.4 ? "X" : rnd() < 0.75 ? "Y" : "Z", status: rnd() < 0.08 ? "EOL" : rnd() < 0.14 ? "NPI" : "Active",
      });
    }
  }
  return out;
})();

export const fmt = { rnd };
