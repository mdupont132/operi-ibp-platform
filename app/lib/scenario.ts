/* ============================================================
   OPERI — SCENARIO SIMULATION ENGINE
   Levers dynamically affect Revenue, Margin, Capacity, Inventory,
   Labor, Service level, Working capital and Risk — concurrently.
   Uses transparent elasticities so the cause→effect is explainable.
   ============================================================ */

export type Levers = {
  demand: number;        // % change in demand          (-30..+40)
  price: number;         // % change in price            (-15..+15)
  commodity: number;     // % change in input cost       (-20..+30)
  leadTime: number;      // weeks added to supply lead   (0..8)
  capacity: number;      // % capacity added             (-10..+25)
  overtime: number;      // OT hours / wk / line added   (0..20)
  supplierHit: number;   // supplier disruption severity (0..100)
};

export const DEFAULT_LEVERS: Levers = {
  demand: 0, price: 0, commodity: 0, leadTime: 0, capacity: 0, overtime: 0, supplierHit: 0,
};

export type Outcome = {
  revenue: number; margin: number; marginPct: number; capacityUtil: number;
  inventoryDays: number; laborCost: number; otPct: number; serviceLevel: number;
  workingCapital: number; riskScore: number;
};

// Baseline plan-of-record (fictional, annualised)
export const BASELINE: Outcome = {
  revenue: 2.46e9,
  margin: 0.246 * 2.46e9 * 0, // placeholder, set below
  marginPct: 0.236,
  capacityUtil: 0.84,
  inventoryDays: 42,
  laborCost: 412e6,
  otPct: 0.104,
  serviceLevel: 0.974,
  workingCapital: 386e6,
  riskScore: 38,
};
BASELINE.margin = BASELINE.revenue * BASELINE.marginPct;

export function simulate(l: Levers): Outcome {
  const d = l.demand / 100, p = l.price / 100, c = l.commodity / 100;
  const cap = l.capacity / 100;

  // Revenue: demand volume x price (with mild price elasticity dampening volume)
  const priceElastic = -0.35 * p; // higher price slightly reduces volume
  const volume = 1 + d + priceElastic;
  const revenue = BASELINE.revenue * volume * (1 + p);

  // Margin %: input cost erodes, price helps, OT & expedite from leadtime/supplier hurt
  const otStrain = (l.overtime / 20) * 0.018 + (l.supplierHit / 100) * 0.012 + (l.leadTime / 8) * 0.009;
  let marginPct = BASELINE.marginPct + p * 0.62 - c * 0.55 - otStrain;
  marginPct = Math.max(0.04, Math.min(0.5, marginPct));
  const margin = revenue * marginPct;

  // Capacity utilisation: demand up loads capacity; added capacity relieves it
  let capacityUtil = BASELINE.capacityUtil * (1 + d) / (1 + cap);
  capacityUtil = Math.max(0.3, Math.min(1.15, capacityUtil));

  // Inventory days: demand swings + lead time + supplier disruption build buffer
  const inventoryDays = Math.max(18, Math.round(
    BASELINE.inventoryDays * (1 + Math.abs(d) * 0.4) + l.leadTime * 1.6 + (l.supplierHit / 100) * 9
  ));

  // Labor: overtime + demand drives cost & OT%
  const otPct = Math.max(0.02, Math.min(0.34, BASELINE.otPct + (l.overtime / 20) * 0.11 + Math.max(0, d) * 0.18 - cap * 0.06));
  const laborCost = BASELINE.laborCost * (1 + Math.max(0, d) * 0.5 + (otPct - BASELINE.otPct) * 1.6);

  // Service level: capacity strain & supplier disruption hurt; capacity & buffer help
  const strain = Math.max(0, capacityUtil - 0.92);
  let serviceLevel = BASELINE.serviceLevel - strain * 0.6 - (l.supplierHit / 100) * 0.05 - (l.leadTime / 8) * 0.02 + cap * 0.015;
  serviceLevel = Math.max(0.82, Math.min(0.995, serviceLevel));

  // Working capital: scales with inventory days and revenue
  const workingCapital = BASELINE.workingCapital * (inventoryDays / BASELINE.inventoryDays) * (revenue / BASELINE.revenue);

  // Risk score 0-100 (higher = worse)
  let riskScore = BASELINE.riskScore
    + strain * 120 + (l.supplierHit / 100) * 26 + (l.leadTime / 8) * 14
    + Math.max(0, c) * 30 + Math.max(0, otPct - 0.14) * 80 - cap * 18;
  riskScore = Math.max(4, Math.min(98, Math.round(riskScore)));

  return { revenue, margin, marginPct, capacityUtil, inventoryDays, laborCost, otPct, serviceLevel, workingCapital, riskScore };
}

export type ScenarioPreset = { id: string; name: string; desc: string; levers: Levers };
export const PRESETS: ScenarioPreset[] = [
  { id: "base", name: "Plan of Record", desc: "Approved consensus plan — no changes applied.", levers: { ...DEFAULT_LEVERS } },
  { id: "surge", name: "Demand Surge +18%", desc: "Construction season runs hot; major OEM win lands early.", levers: { ...DEFAULT_LEVERS, demand: 18, overtime: 8 } },
  { id: "recession", name: "Soft Demand −14%", desc: "Macro slowdown compresses volume across A-families.", levers: { ...DEFAULT_LEVERS, demand: -14, price: -3 } },
  { id: "commodity", name: "Commodity Spike +22%", desc: "Input-cost index jump; margin protection in focus.", levers: { ...DEFAULT_LEVERS, commodity: 22, price: 6 } },
  { id: "disruption", name: "Supplier Disruption", desc: "Single-source components supplier outage, +4wk lead time.", levers: { ...DEFAULT_LEVERS, supplierHit: 72, leadTime: 4 } },
  { id: "expansion", name: "Capacity Expansion +15%", desc: "Brightfield ramp adds flex capacity to relieve bottlenecks.", levers: { ...DEFAULT_LEVERS, capacity: 15, demand: 8 } },
];

export const LEVER_META: { key: keyof Levers; label: string; min: number; max: number; step: number; unit: string }[] = [
  { key: "demand", label: "Demand change", min: -30, max: 40, step: 1, unit: "%" },
  { key: "price", label: "Price change", min: -15, max: 15, step: 1, unit: "%" },
  { key: "commodity", label: "Input / commodity cost", min: -20, max: 30, step: 1, unit: "%" },
  { key: "capacity", label: "Capacity added", min: -10, max: 25, step: 1, unit: "%" },
  { key: "overtime", label: "Overtime added", min: 0, max: 20, step: 1, unit: "hrs/wk" },
  { key: "leadTime", label: "Supply lead-time shock", min: 0, max: 8, step: 1, unit: "wks" },
  { key: "supplierHit", label: "Supplier disruption", min: 0, max: 100, step: 1, unit: "sev" },
];
