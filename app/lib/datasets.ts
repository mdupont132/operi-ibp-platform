/* ============================================================
   OPERI — MODULE DATASETS (derived, deterministic)
   Workforce · Inventory · Capital · Financial · Procurement · Risk
   ============================================================ */
import { FAMILIES, PLANTS, MONTHS, HIST_CUTOVER, FAMILY_SERIES, TOTAL_REVENUE, mulberry32, SUPPLIERS } from "./data";

const rnd = mulberry32(77110023);
const rand = (lo: number, hi: number) => lo + (hi - lo) * rnd();

// ---------------- WORKFORCE ----------------
export type PlantWorkforce = {
  id: string; name: string; requiredFte: number; scheduledFte: number; gap: number;
  utilization: number; otPct: number; productivity: number; skillsCoverage: number;
  attrition: number; absenteeism: number; riskScore: number; shifts: number;
};
export const WORKFORCE: PlantWorkforce[] = PLANTS.map((p) => {
  const requiredFte = Math.round(p.headcount * (0.96 + (p.util - 0.8) * 0.6));
  const scheduledFte = p.headcount;
  const gap = scheduledFte - requiredFte;
  const utilization = Math.min(1.08, p.util + rand(-0.02, 0.03));
  const attrition = +(rand(0.06, 0.19)).toFixed(3);
  const absenteeism = +(rand(0.03, 0.09)).toFixed(3);
  const skillsCoverage = +(rand(0.72, 0.97)).toFixed(3);
  const productivity = +(rand(0.88, 1.14)).toFixed(3);
  const riskScore = Math.round(
    (p.otPct > 0.14 ? 22 : 8) + attrition * 110 + absenteeism * 120 + (1 - skillsCoverage) * 50 + (gap < 0 ? 18 : 4) + (p.util > 0.9 ? 14 : 0)
  );
  return { id: p.id, name: p.name, requiredFte, scheduledFte, gap, utilization, otPct: p.otPct, productivity, skillsCoverage, attrition, absenteeism, riskScore, shifts: p.util > 0.88 ? 3 : 2 };
}).sort((a, b) => b.riskScore - a.riskScore);

// Required vs available FTE series (network) over horizon
export const FTE_SERIES = MONTHS.map((mp, i) => {
  const seasonal = 1 + 0.12 * Math.sin(((mp.month - 6) / 12) * Math.PI * 2);
  const required = Math.round(6100 * seasonal * (1 + i * 0.0012));
  const available = 6420 + Math.round(Math.sin(i / 5) * 90);
  return { label: mp.label, required, available, gap: available - required, isForecast: mp.isForecast };
});

export const SHIFT_PLAN = PLANTS.map((p) => ({
  plant: p.name, id: p.id,
  shift1: Math.round(p.headcount * 0.42), shift2: Math.round(p.headcount * 0.36),
  shift3: p.util > 0.88 ? Math.round(p.headcount * 0.22) : 0,
  weekend: p.util > 0.9, coverage: +(rand(0.9, 1.0)).toFixed(2),
}));

export const SKILLS = [
  { skill: "Assembly line operation", coverage: 0.91, demand: "High", gap: 12 },
  { skill: "Machining / fabrication", coverage: 0.86, demand: "High", gap: 18 },
  { skill: "Outdoor-equipment build", coverage: 0.74, demand: "High", gap: 31 },
  { skill: "Quality / test", coverage: 0.68, demand: "Medium", gap: 22 },
  { skill: "Maintenance / reliability", coverage: 0.79, demand: "High", gap: 26 },
  { skill: "Automation / controls", coverage: 0.61, demand: "Rising", gap: 38 },
  { skill: "Logistics / materials", coverage: 0.93, demand: "Medium", gap: 7 },
];

export const STAFFING_ALERTS = [
  { plant: "Kestrel Park", severity: "high", msg: "Outdoor-equipment fab short 31 FTE vs Q3 peak load; OT at 15.6% and rising.", impact: "Service risk on Outdoor Equipment" },
  { plant: "Cedar Forge", severity: "med", msg: "Assembly line OT 12.4% sustained 6 wks - burnout & cost risk.", impact: "+$1.2M unplanned labor" },
  { plant: "Copperline", severity: "med", msg: "Automation/controls coverage 61% - single-deep on 2 lines.", impact: "Reliability exposure" },
  { plant: "Brightfield", severity: "low", msg: "Ramp staffing on plan; learning curve at 88% of standard.", impact: "Productivity headwind" },
];

// ---------------- INVENTORY ----------------
export type InvRow = {
  family: string; id: string; onHand: number; safetyStock: number; target: number;
  days: number; targetDays: number; fillRate: number; eo: number; wc: number;
};
export const INVENTORY: InvRow[] = FAMILIES.map((f) => {
  const onHand = Math.round(FAMILY_SERIES[f.id].units[HIST_CUTOVER - 1] * rand(1.0, 1.8));
  const safetyStock = Math.round(onHand * rand(0.28, 0.42));
  const target = Math.round(onHand * rand(0.78, 0.95));
  const days = Math.round(rand(28, 58));
  const targetDays = Math.round(days * rand(0.78, 0.95));
  const fillRate = +(rand(0.93, 0.995)).toFixed(3);
  const eo = Math.round(onHand * f.price * rand(0.01, 0.06));
  const wc = Math.round(onHand * f.price * (1 - f.grossMargin));
  return { family: f.name, id: f.id, onHand, safetyStock, target, days, targetDays, fillRate, eo, wc };
});

export const INV_PROJECTION = MONTHS.map((mp, i) => {
  const base = 100, drift = Math.sin(i / 4) * 14;
  return {
    label: mp.label, isForecast: mp.isForecast,
    projected: Math.round(base + drift + (mp.isForecast ? -i * 0.6 : 0)),
    safety: 58, target: 82,
  };
});

// service vs inventory tradeoff curve
export const SERVICE_CURVE = Array.from({ length: 9 }, (_, i) => {
  const days = 24 + i * 6;
  const service = 0.86 + 0.14 * (1 - Math.exp(-(days - 24) / 26));
  return { days, service: +service.toFixed(3) };
});

// ---------------- CAPITAL ----------------
export type CapProject = {
  id: string; name: string; category: string; plant: string; budget: number; spent: number;
  npv: number; irr: number; payback: number; status: string; priority: string; risk: string;
};
const CAP_NAMES = [
  ["Brightfield line 3 ramp", "Capacity"], ["Cedar Forge assembly upgrade", "Modernization"],
  ["Kestrel Park automation cell", "Automation"], ["Network energy / decarb retrofit", "Sustainability"],
  ["Copperline test lab", "R&D / NPI"], ["Maple Hollow WMS + ASRS", "Logistics"],
  ["Ironvale line refurbishment", "Reliability"], ["Saltmarsh export dock expansion", "Capacity"],
  ["Predictive maintenance platform", "Digital"], ["Harlow Bend packaging line", "Capacity"],
  ["EHS / safety systems refresh", "Compliance"], ["Smart-electronics pilot plant", "R&D / NPI"],
];
export const CAPITAL: CapProject[] = CAP_NAMES.map(([name, category], i) => {
  const budget = Math.round(rand(4, 64)) * 1e6;
  const spent = Math.round(budget * rand(0.05, 0.85));
  const irr = +(rand(0.09, 0.34)).toFixed(3);
  const npv = Math.round(budget * rand(0.2, 1.4));
  return {
    id: `CAP-${20 + i}`, name, category, plant: PLANTS[i % PLANTS.length].name,
    budget, spent, npv, irr, payback: +(rand(1.6, 6.2)).toFixed(1),
    status: rnd() < 0.2 ? "On hold" : rnd() < 0.55 ? "In execution" : "Approved",
    priority: irr > 0.22 ? "High" : irr > 0.15 ? "Medium" : "Low",
    risk: rnd() < 0.25 ? "High" : rnd() < 0.6 ? "Medium" : "Low",
  };
}).sort((a, b) => b.npv - a.npv);

export const CAPITAL_ENVELOPE = 248e6;

// ---------------- FINANCIAL ----------------
export const PL_LINES = [
  { line: "Net Revenue", plan: 2.46e9, actual: 2.41e9, py: 2.28e9, type: "rev" },
  { line: "Cost of Goods Sold", plan: -1.88e9, actual: -1.86e9, py: -1.76e9, type: "cost" },
  { line: "Gross Margin", plan: 580e6, actual: 552e6, py: 522e6, type: "sub" },
  { line: "Operating Expense", plan: -286e6, actual: -279e6, py: -271e6, type: "cost" },
  { line: "EBITDA", plan: 294e6, actual: 273e6, py: 251e6, type: "sub" },
  { line: "Depreciation & Amort.", plan: -88e6, actual: -86e6, py: -82e6, type: "cost" },
  { line: "Operating Income", plan: 206e6, actual: 187e6, py: 169e6, type: "total" },
];

export const MARGIN_WATERFALL = [
  { label: "PY Margin", value: 522, type: "start" },
  { label: "Volume", value: 41, type: "pos" },
  { label: "Price", value: 58, type: "pos" },
  { label: "Mix", value: 14, type: "pos" },
  { label: "Input cost", value: -68, type: "neg" },
  { label: "Labor / OT", value: -22, type: "neg" },
  { label: "FX", value: 7, type: "pos" },
  { label: "CY Margin", value: 552, type: "end" },
];

export const GAP_TO_TARGET = [
  { label: "Current plan", value: 273 },
  { label: "Pricing actions", value: 14 },
  { label: "Mix shift to Outdoor Eq.", value: 11 },
  { label: "OT reduction", value: 6 },
  { label: "Procurement savings", value: 9 },
  { label: "Target (EBITDA)", value: 313 },
];

export const CASH_SERIES = MONTHS.map((mp, i) => ({
  label: mp.label, isForecast: mp.isForecast,
  operating: Math.round(22 + Math.sin(i / 3) * 7 + i * 0.15),
  workingCapital: Math.round(-6 + Math.cos(i / 4) * 9),
  free: Math.round(15 + Math.sin(i / 3.5) * 6 + i * 0.1),
}));

export const REVENUE_BY_FAMILY = FAMILIES.map((f, i) => ({
  name: f.name, value: Math.round(TOTAL_REVENUE.slice(HIST_CUTOVER - 12, HIST_CUTOVER).reduce((s, _, k) => s + FAMILY_SERIES[f.id].units[HIST_CUTOVER - 12 + k] * f.price, 0)),
  margin: f.grossMargin,
}));

// ---------------- PROCUREMENT ----------------
export const COMMODITY_INDEX = MONTHS.map((mp, i) => ({
  label: mp.label, isForecast: mp.isForecast,
  metals: Math.round(100 + Math.sin(i / 5) * 12 + i * 0.5 + rand(-2, 2)),
  motors: Math.round(100 + Math.cos(i / 4) * 16 + i * 0.7 + rand(-3, 3)),
  electronics: Math.round(100 + Math.sin(i / 6 + 1) * 9 + i * 0.3 + rand(-2, 2)),
}));

export const PO_PIPELINE = [
  { stage: "Requisition", count: 142, value: 38e6 },
  { stage: "Sourcing", count: 86, value: 61e6 },
  { stage: "PO issued", count: 214, value: 128e6 },
  { stage: "In transit", count: 168, value: 94e6 },
  { stage: "Received", count: 312, value: 156e6 },
];

export const MATERIAL_COVERAGE = SUPPLIERS.slice(0, 8).map((s) => ({
  supplier: s.name, category: s.category, coverageDays: Math.round(rand(8, 46)),
  leadTime: s.leadTime, reliability: s.reliability, risk: s.risk, single: s.single, spend: s.spend,
}));

export const PROCUREMENT_KPIS = {
  spendUnderMgmt: 0.82, savingsYtd: 23.4e6, savingsTarget: 31e6,
  onTimeDelivery: 0.941, supplierRiskAvg: 41, singleSourceSkus: 184,
};

// ---------------- RISK / EXCEPTIONS ----------------
export type Exception = {
  id: string; title: string; type: string; module: string; severity: "high" | "med" | "low";
  owner: string; status: string; valueAtRisk: number; detail: string; rec: string;
};
export const EXCEPTIONS: Exception[] = [
  { id: "EX-1042", title: "Assembly capacity overload - Cedar Forge Wk32-36", type: "Capacity", module: "Supply", severity: "high", owner: "S. Okafor", status: "Mitigating", valueAtRisk: 4.8e6, detail: "Projected load 104% vs available on flagship assembly line during peak. Demand surge in Home Appliances A-items.", rec: "Shift 1,800 units to Harlow Bend + add weekend shift; pre-build 2 weeks ahead." },
  { id: "EX-1039", title: "Single-source components supplier risk - Dunmore Plastics", type: "Supplier", module: "Procurement", severity: "high", owner: "M. Reyes", status: "Open", valueAtRisk: 6.2e6, detail: "Reliability dropped to 81%; single-source on 3 control modules. +4wk lead-time signal.", rec: "Qualify Brightline Motors as alternate; build 3-week strategic buffer." },
  { id: "EX-1051", title: "Outdoor-equipment staffing shortage - Kestrel Park", type: "Workforce", module: "Workforce", severity: "high", owner: "T. Lindqvist", status: "Open", valueAtRisk: 2.9e6, detail: "31 FTE short vs Q3 peak; OT at 15.6%; attrition 17%. Service on Outdoor Equipment at risk.", rec: "Accelerate hiring + cross-train from Brightfield; cap OT via 3rd shift." },
  { id: "EX-1033", title: "Input-cost index +22% - margin exposure", type: "Financial", module: "Financial", severity: "med", owner: "P. Nasser", status: "Investigating", valueAtRisk: 5.4e6, detail: "Commodity spike erodes Power Tools margin by ~3.1pts if unhedged.", rec: "Pass-through pricing on contract renewals; evaluate index hedge." },
  { id: "EX-1047", title: "Excess inventory - Replacement Parts", type: "Inventory", module: "Inventory", severity: "med", owner: "J. Adeyemi", status: "Open", valueAtRisk: 1.6e6, detail: "Replacement Parts days-of-supply at 58 vs 38 target; intermittent demand over-forecast.", rec: "Reduce replenishment; flag 240 SKUs for E&O review." },
  { id: "EX-1055", title: "Forecast accuracy decline - Smart Electronics", type: "Demand", module: "Demand", severity: "med", owner: "A. Bianchi", status: "Investigating", valueAtRisk: 2.1e6, detail: "wMAPE rose to 23% on make-to-order electronics; new-product cannibalization suspected.", rec: "Switch to regression w/ pipeline driver; planner review on 14 items." },
  { id: "EX-1061", title: "Brightfield ramp behind learning curve", type: "Capacity", module: "Supply", severity: "low", owner: "R. Holt", status: "Open", valueAtRisk: 0.9e6, detail: "Ramp at 88% of standard productivity; flex capacity assumptions optimistic.", rec: "Re-baseline ramp curve; add 1 supervisor + targeted training." },
  { id: "EX-1064", title: "DSO creep on Export channel", type: "Financial", module: "Financial", severity: "low", owner: "P. Nasser", status: "Open", valueAtRisk: 1.2e6, detail: "Export DSO up 4 days; working-capital headwind ~$1.2M.", rec: "Tighten terms on 3 accounts; review credit limits." },
];

export const RISK_TYPES = ["Demand", "Supply", "Capacity", "Supplier", "Inventory", "Workforce", "Financial"];
export const RISK_HEATMAP = FAMILIES.map((f) => ({
  family: f.name,
  cells: RISK_TYPES.map((t) => ({ type: t, score: Math.round(rand(8, 92)) })),
}));
