"use client";
/* ============================================================
   OPERI — DRILL-DOWN REGISTRY
   Each headline chart links to /insight/<slug>, an expanded
   single-focus view: drivers, big chart, AI narrative, breakdown.
   ============================================================ */
import React from "react";
import { TrendArea, LinesChart, BarsChart, Waterfall, RadarX, Donut } from "@/components/charts";
import { MONTHS, HIST_CUTOVER, TOTAL_REVENUE, TOTAL_UNITS, PLANTS } from "./data";
import { GAP_TO_TARGET, INVENTORY, FTE_SERIES, COMMODITY_INDEX, EXCEPTIONS, WORKFORCE, MARGIN_WATERFALL, CASH_SERIES, SERVICE_CURVE, PO_PIPELINE, CAPITAL, REVENUE_BY_FAMILY, CAPITAL_ENVELOPE } from "./datasets";
import { usdCompact, pct } from "./format";

const A = "#6d74ff", B = "#46b6e6", C = "#3ecf8e", D = "#f3b54e", E = "#f56d72";
const fcLabel = MONTHS.find((m) => m.isForecast)?.label;

export type Driver = { label: string; value: React.ReactNode; delta?: number; note?: string; icon?: string; invert?: boolean };
export type DrillSpec = {
  title: string; story: string; ask: string;
  source: { href: string; label: string };
  icon?: string; chartTitle: string; chartSub?: string;
  drivers: Driver[];
  chart: () => React.ReactNode;
  narrative: string;
  table?: { title: string; sub?: string; head: { label: string; num?: boolean }[]; rows: (string | number)[][] };
};

const revData = MONTHS.slice(HIST_CUTOVER - 18, HIST_CUTOVER + 6).map((mp) => ({
  label: mp.label, revenue: Math.round(TOTAL_REVENUE[mp.idx] / 1e6), target: Math.round((TOTAL_REVENUE[mp.idx] / 1e6) * 1.04),
}));
const demandData = MONTHS.slice(HIST_CUTOVER - 18, HIST_CUTOVER + 6).map((mp) => ({
  label: mp.label, units: Math.round(TOTAL_UNITS[mp.idx] / 1000), consensus: Math.round((TOTAL_UNITS[mp.idx] / 1000) * 1.06),
}));
const capData = [...PLANTS].sort((a, b) => b.util - a.util).map((p) => ({ label: p.name, load: Math.round(p.util * 100) }));
const invData = INVENTORY.map((r) => ({ label: r.family, days: r.days, target: r.targetDays }));
const fteData = FTE_SERIES.slice(-24).map((r) => ({ label: r.label, required: r.required, available: r.available }));
const riskData = [...EXCEPTIONS].sort((a, b) => b.valueAtRisk - a.valueAtRisk).map((e) => ({ label: e.id, var: +(e.valueAtRisk / 1e6).toFixed(1) }));
const healthRadar = [
  { axis: "Service", plan: 88, target: 95 }, { axis: "Cost", plan: 82, target: 90 },
  { axis: "Cash", plan: 76, target: 88 }, { axis: "Capacity", plan: 71, target: 85 },
  { axis: "Labor", plan: 79, target: 90 }, { axis: "Risk", plan: 68, target: 85 },
];
const methods = [
  { label: "Ensemble", wmape: 11 }, { label: "Regression", wmape: 13 }, { label: "SARIMA", wmape: 14 },
  { label: "Prophet", wmape: 15 }, { label: "Holt-Winters", wmape: 15 }, { label: "ARIMA", wmape: 16 },
  { label: "SES", wmape: 19 }, { label: "Seasonal naive", wmape: 27 },
];

const cashData = CASH_SERIES.slice(-24).map((r) => ({ label: r.label, operating: r.operating, free: r.free, wc: r.workingCapital }));
const plData = [
  { label: "Revenue", plan: 2460, actual: 2410 }, { label: "Gross margin", plan: 580, actual: 552 },
  { label: "EBITDA", plan: 294, actual: 273 }, { label: "Op. income", plan: 206, actual: 187 },
];
const serviceData = SERVICE_CURVE.map((d) => ({ label: `${d.days}d`, service: +(d.service * 100).toFixed(1) }));
const poData = PO_PIPELINE.map((p) => ({ label: p.stage, value: Math.round(p.value / 1e6) }));
const capData2 = [...CAPITAL].sort((a, b) => b.npv - a.npv).slice(0, 8).map((c) => ({ label: c.name, npv: Math.round(c.npv / 1e6) }));
const revMix = REVENUE_BY_FAMILY.map((r) => ({ name: r.name, value: Math.round(r.value / 1e6) }));

export const DRILL: Record<string, DrillSpec> = {
  "revenue": {
    title: "Revenue vs Target", story: "Revenue is tracking ~4% under the stretch target. The gap is concentrated in two families where demand softened, partly offset by Outdoor Equipment strength.",
    ask: "Walk me through the revenue gap to target and how to close it.", source: { href: "/control-tower", label: "Control Tower" },
    icon: "trending", chartTitle: "Revenue vs target", chartSub: "$M · trailing 18 months + plan horizon",
    drivers: [
      { label: "Revenue (FY)", value: "$2.41B", delta: 4.2, note: "vs prior year", icon: "dollar" },
      { label: "Plan target", value: "$2.46B", note: "stretch plan", icon: "target" },
      { label: "Gap to plan", value: "-$50M", delta: -2.0, note: "recovering forward", icon: "trending", invert: true },
    ],
    chart: () => <TrendArea data={revData} height={340} series={[{ key: "revenue", color: A, name: "Revenue" }, { key: "target", color: B, name: "Target" }]} />,
    narrative: "Trailing revenue is ~$2.41B vs a $2.46B plan. The shortfall is driven by Power Tools (commodity-linked softening) and a one-time Smart Electronics NPI dip, partly offset by Outdoor Equipment momentum (+6.8%). The forward plan recovers toward target as Brightfield ramps and pricing actions land.",
  },
  "demand-signal": {
    title: "Demand Signal", story: "Network demand is trending up ~1.6%/yr. The consensus plan sits ~6% above the statistical baseline after planner overrides and promotions.",
    ask: "Explain the demand signal and what is driving the consensus uplift.", source: { href: "/demand", label: "Demand Planning" },
    icon: "trending", chartTitle: "Demand signal", chartSub: "Units (000s) · statistical baseline vs consensus plan",
    drivers: [
      { label: "Consensus uplift", value: "+10.1%", delta: 10.1, note: "over statistical", icon: "sparkles" },
      { label: "Forecast accuracy", value: "88%", delta: 3, note: "1 − wMAPE", icon: "target" },
      { label: "Bias", value: "+1.2%", note: "slightly over", icon: "gauge" },
    ],
    chart: () => <LinesChart data={demandData} height={340} refX={fcLabel} series={[{ key: "units", color: A, name: "Statistical" }, { key: "consensus", color: C, name: "Consensus" }]} />,
    narrative: "The statistical baseline captures trend and seasonality; the consensus plan adds +3.2% planner judgment, +4.8% promotions and +2.1% sales intelligence. Accuracy is strong network-wide (wMAPE ~12%) but weak on Smart Electronics — the one series to watch and the candidate for a model switch.",
  },
  "capacity": {
    title: "Capacity Load by Site", story: "Two plants run hot (Kestrel Park 94%, Cedar Forge 91%) while Brightfield sits at 64% — the relief valve for rebalancing without overtime.",
    ask: "Where is capacity overloaded and how do I rebalance it?", source: { href: "/supply", label: "Supply Planning" },
    icon: "factory", chartTitle: "Capacity load by site", chartSub: "Projected line load vs available (peak season)",
    drivers: [
      { label: "Hottest site", value: "94%", note: "Kestrel Park", icon: "gauge", invert: true },
      { label: "Network utilization", value: "84%", delta: 2, note: "2 sites > 90%", icon: "factory" },
      { label: "Relief capacity", value: "64%", note: "Brightfield", icon: "check" },
    ],
    chart: () => <BarsChart data={capData} height={360} horizontal bars={[{ key: "load", color: A, name: "Capacity load %" }]} />,
    narrative: "Kestrel Park (outdoor-equipment fab) and Cedar Forge (flagship assembly) are the binding constraints; Cedar Forge is projected to breach 100% in Wk32-36. Brightfield at 64% absorbs the overflow. Rebalancing ~1,800 units of Home Appliances to Harlow Bend resolves the peak overload without overtime and protects ~$4.8M of revenue.",
    table: { title: "Site load detail", sub: "Utilization, service and overtime by plant", head: [{ label: "Site" }, { label: "Load %", num: true }, { label: "Service", num: true }, { label: "Overtime", num: true }],
      rows: [...PLANTS].sort((a, b) => b.util - a.util).map((p) => [p.name, `${Math.round(p.util * 100)}%`, pct(p.serviceLevel), pct(p.otPct)]) },
  },
  "ebitda-gap": {
    title: "EBITDA Gap to Target", story: "The plan lands $40M below the $313M EBITDA target. Four levers — pricing, mix, overtime and procurement — close the gap.",
    ask: "How do I close the EBITDA gap to target?", source: { href: "/financial", label: "Financial Planning" },
    icon: "target", chartTitle: "Gap to EBITDA target", chartSub: "$M · bridge from current plan to target",
    drivers: [
      { label: "Plan EBITDA", value: "$273M", delta: -2.1, note: "current plan", icon: "cash", invert: true },
      { label: "Target", value: "$313M", note: "board target", icon: "target" },
      { label: "Gap", value: "-$40M", note: "fully bridgeable", icon: "trending", invert: true },
    ],
    chart: () => <Waterfall data={GAP_TO_TARGET} height={360} />,
    narrative: "Current plan EBITDA is $273M. Pricing actions (+$14M), a mix shift toward Outdoor Equipment at 31.8% margin (+$11M), overtime reduction (+$6M) and procurement savings (+$9M) bridge to the $313M target. The mix shift is the highest-quality lever — it lifts structural margin, not just this cycle.",
  },
  "inventory-days": {
    title: "Inventory Days vs Target", story: "Network inventory is ~42 days vs a 38-day target. Replacement Parts is the outlier at 58 days — the single biggest working-capital release.",
    ask: "Where is inventory above target and how much cash can I free?", source: { href: "/inventory", label: "Inventory Planning" },
    icon: "layers", chartTitle: "Inventory days vs target", chartSub: "Days of supply by product family",
    drivers: [
      { label: "Network days", value: "42", delta: -3, note: "target 38", icon: "layers", invert: true },
      { label: "Releasable cash", value: "$1.6M", note: "no service impact", icon: "cash" },
      { label: "Fill rate", value: "97.8%", delta: 0.4, note: "line-item", icon: "check" },
    ],
    chart: () => <BarsChart data={invData} height={340} bars={[{ key: "days", color: A, name: "Actual days" }, { key: "target", color: C, name: "Target days" }]} />,
    narrative: "Replacement Parts runs hottest (58 vs 38) on intermittent demand that has been over-forecast — about $1.6M of excess that can be released with no service impact. Home Appliances and Packaging are near optimal. The service-vs-inventory curve flattens past ~46 days, so holding more buys almost no extra service.",
  },
  "workforce-fte": {
    title: "Workforce — Required vs Available", story: "Headcount nets out with a small buffer, but it is mal-distributed: Kestrel Park is short into Q3 peak while Cedar Forge burns overtime.",
    ask: "Summarize the workforce constraints and the staffing fix.", source: { href: "/workforce", label: "Workforce Planning" },
    icon: "users", chartTitle: "Required vs available FTE", chartSub: "Network headcount over the planning horizon",
    drivers: [
      { label: "Network buffer", value: "+320 FTE", note: "but mal-distributed", icon: "users" },
      { label: "Top gap", value: "-31 FTE", note: "Kestrel Park", icon: "alert", invert: true },
      { label: "Overtime", value: "10.4%", delta: 6.4, note: "target 8%", icon: "clock", invert: true },
    ],
    chart: () => <LinesChart data={fteData} height={340} series={[{ key: "required", color: A, name: "Required" }, { key: "available", color: C, name: "Available" }]} />,
    narrative: "The network carries a ~+320 FTE buffer, but Kestrel Park is 31 FTE short into Q3 peak with overtime at 15.6% and 17% attrition — the top labor risk. A 3rd shift plus cross-training from under-utilized Brightfield caps overtime (~$1.2M) and protects service on Outdoor Equipment.",
    table: { title: "Site workforce risk", sub: "Ranked by composite risk score", head: [{ label: "Site" }, { label: "Gap (FTE)", num: true }, { label: "Overtime", num: true }, { label: "Risk", num: true }],
      rows: WORKFORCE.slice(0, 6).map((w) => [w.name, `${w.gap >= 0 ? "+" : ""}${w.gap}`, pct(w.otPct), `${w.riskScore}`]) },
  },
  "input-cost": {
    title: "Input Cost Index", story: "Motors & drives is the steepest mover (+22%) and the main margin threat on Power Tools. Pass-through pricing recovers most of the exposure.",
    ask: "What is the top input-cost exposure and how do I protect margin?", source: { href: "/procurement", label: "Procurement" },
    icon: "trending", chartTitle: "Input cost index", chartSub: "Indexed to 100 · metals, motors & drives, electronics",
    drivers: [
      { label: "Motors & drives", value: "+22%", delta: 22, note: "steepest mover", icon: "trending", invert: true },
      { label: "Margin at risk", value: "-3.1 pts", note: "Power Tools", icon: "alert", invert: true },
      { label: "Protectable", value: "$5.4M", note: "via pass-through", icon: "shield" },
    ],
    chart: () => <LinesChart data={COMMODITY_INDEX.slice(18)} height={340} refX={fcLabel} series={[{ key: "metals", color: A, name: "Metals" }, { key: "motors", color: B, name: "Motors & drives" }, { key: "electronics", color: D, name: "Electronics" }]} />,
    narrative: "The motors & drives index has climbed ~22%, eroding Power Tools margin by ~3.1 points if unhedged. Contract pass-through on renewals recovers most of the exposure (~$5.4M protected); an index hedge is the alternative. Metals and electronics are comparatively stable.",
  },
  "value-at-risk": {
    title: "Value at Risk by Exception", story: "Eight open exceptions carry ~$13.9M of exposure — concentrated in three high-severity items, each with a one-click mitigation.",
    ask: "What are the top risks this cycle and the recommended fixes?", source: { href: "/risk", label: "Risk & Exceptions" },
    icon: "alert", chartTitle: "Value at risk by exception", chartSub: "$M exposure, ranked",
    drivers: [
      { label: "Total at risk", value: "$13.9M", note: "this cycle", icon: "shield", invert: true },
      { label: "High-severity", value: "3", note: "of 8 exceptions", icon: "alert", invert: true },
      { label: "With mitigation", value: "8 / 8", note: "all owned", icon: "check" },
    ],
    chart: () => <BarsChart data={riskData} height={360} horizontal bars={[{ key: "var", color: E, name: "$M at risk" }]} />,
    narrative: "The exposure is top-heavy: a single-source components supplier ($6.2M), assembly capacity at Cedar Forge ($4.8M) and outdoor-equipment staffing at Kestrel Park ($2.9M) account for most of the $13.9M. Each has an owned, recommended mitigation that can be promoted into the plan as a scenario.",
    table: { title: "Open exceptions", sub: "Owner, status and exposure", head: [{ label: "ID" }, { label: "Exception" }, { label: "Owner" }, { label: "$ at risk", num: true }],
      rows: [...EXCEPTIONS].sort((a, b) => b.valueAtRisk - a.valueAtRisk).map((e) => [e.id, e.title, e.owner, usdCompact(e.valueAtRisk)]) },
  },
  "forecast-accuracy": {
    title: "Forecast Model Leaderboard", story: "The ensemble wins on most series (wMAPE ~11%), but on low-volume make-to-order electronics a simple regression beats it — the smarter call there.",
    ask: "Which forecast model should I trust and where?", source: { href: "/forecasting", label: "AI Forecasting Studio" },
    icon: "chart", chartTitle: "Model accuracy (lower is better)", chartSub: "Weighted MAPE across all series",
    drivers: [
      { label: "Best model", value: "Ensemble", note: "wMAPE 11%", icon: "sparkles" },
      { label: "Lift vs naive", value: "+16 pts", delta: 16, note: "accuracy gain", icon: "trending" },
      { label: "Confidence", value: "81%", delta: 3, note: "plan-weighted", icon: "target" },
    ],
    chart: () => <BarsChart data={methods} height={360} horizontal bars={[{ key: "wmape", color: A, name: "wMAPE %" }]} />,
    narrative: "The ensemble leads overall (wMAPE ~11%) by blending Holt-Winters, SARIMA, Prophet-style and regression learners with backtested weights. On Smart Electronics, two NPI items break the seasonal pattern, so a regression model using the sales-pipeline driver cuts error by ~8 points — switch those 14 items and flag for planner review.",
  },
  "health": {
    title: "Integrated Health", story: "The plan is healthy on service and cost but trails target on capacity, cash and risk - the three dimensions to push this cycle.",
    ask: "Where is the integrated plan weakest against target?", source: { href: "/control-tower", label: "Control Tower" },
    icon: "gauge", chartTitle: "Plan vs target by dimension", chartSub: "Six dimensions of the integrated plan",
    drivers: [
      { label: "Strongest", value: "Service", note: "88 vs 95 target", icon: "check" },
      { label: "Weakest", value: "Risk", note: "68 vs 85 target", icon: "alert", invert: true },
      { label: "Composite health", value: "77%", delta: 2, note: "vs prior cycle", icon: "gauge" },
    ],
    chart: () => <RadarX data={healthRadar} height={360} keys={[{ key: "plan", color: A, name: "Plan" }, { key: "target", color: C, name: "Target" }]} />,
    narrative: "Service (88) and cost (82) are close to target, but capacity (71), cash (76) and especially risk (68) lag. The same three levers recur across modules: relieve the Cedar Forge / Kestrel Park capacity squeeze, release working capital from Replacement Parts, and mitigate the top three exceptions - each closes a dimension here.",
  },
  "revenue-mix": {
    title: "Revenue Mix by Family", story: "Home Appliances and Power Tools drive over half of revenue, but Outdoor Equipment and Smart Electronics carry the richest margins - the mix the plan is steering toward.",
    ask: "How is revenue split by family and where is the margin?", source: { href: "/financial", label: "Financial Planning" },
    icon: "layers", chartTitle: "Revenue by family", chartSub: "Trailing 12 months · $M",
    drivers: [
      { label: "Largest family", value: "Home Appliances", note: "~34% of revenue", icon: "layers" },
      { label: "Richest margin", value: "Smart Electronics", note: "37.2% gross", icon: "dollar" },
      { label: "Fastest growing", value: "Outdoor Equipment", delta: 6.8, note: "+6.8% / yr", icon: "trending" },
    ],
    chart: () => <Donut data={revMix} height={360} />,
    narrative: "Volume concentrates in Home Appliances and Power Tools, but margin concentrates in Outdoor Equipment (31.8%) and Smart Electronics (37.2%). The financial plan deliberately shifts mix toward Outdoor Equipment - it lifts blended margin structurally while demand is trending up.",
  },
  "margin-bridge": {
    title: "Margin Bridge (PY to CY)", story: "Pricing (+$58M) and volume (+$41M) drove margin up, but input-cost inflation (-$68M) and labor/overtime (-$22M) ate most of the gains.",
    ask: "What moved gross margin year over year?", source: { href: "/financial", label: "Financial Planning" },
    icon: "trending", chartTitle: "Margin bridge", chartSub: "$M · prior year to current year, by driver",
    drivers: [
      { label: "Price", value: "+$58M", delta: 58, note: "largest tailwind", icon: "dollar" },
      { label: "Input cost", value: "-$68M", note: "largest headwind", icon: "alert", invert: true },
      { label: "Net margin", value: "+$30M", delta: 5.7, note: "522 -> 552", icon: "trending" },
    ],
    chart: () => <Waterfall data={MARGIN_WATERFALL} height={360} />,
    narrative: "Gross margin rose from $522M to $552M. Pricing actions (+$58M), volume (+$41M) and favorable mix (+$14M) were partly offset by input-cost inflation (-$68M, concentrated in motors & drives) and labor/overtime (-$22M). Protecting margin means pass-through pricing and overtime discipline.",
  },
  "cash": {
    title: "Cash Flow Forecast", story: "Operating cash is steady, but working capital swings with the volume cycle. Releasing inventory and tightening export terms lift free cash flow.",
    ask: "What is the cash flow outlook and how do I improve it?", source: { href: "/financial", label: "Financial Planning" },
    icon: "cash", chartTitle: "Cash flow forecast", chartSub: "$M / month · operating, working capital, free cash flow",
    drivers: [
      { label: "Operating CF", value: "~$24M/mo", delta: 3, note: "stable", icon: "cash" },
      { label: "Free CF", value: "~$16M/mo", delta: 2, note: "after capex", icon: "dollar" },
      { label: "WC tied up", value: "$386M", note: "in inventory", icon: "layers", invert: true },
    ],
    chart: () => <LinesChart data={cashData} height={360} series={[{ key: "operating", color: A, name: "Operating" }, { key: "free", color: C, name: "Free cash flow" }, { key: "wc", color: D, name: "Working capital" }]} />,
    narrative: "Operating cash flow is steady at ~$24M/month, but working capital oscillates with the demand cycle and a 4-day DSO creep on the export channel is a ~$1.2M headwind. Releasing ~$1.6M from Replacement Parts inventory and tightening export terms are the two cleanest free-cash levers.",
  },
  "pl": {
    title: "Driver-Based P&L", story: "Revenue is tracking just under plan, but margin compression flows straight through to a $21M EBITDA miss versus plan.",
    ask: "Walk me through the P&L plan vs actual.", source: { href: "/financial", label: "Financial Planning" },
    icon: "dollar", chartTitle: "P&L — plan vs actual", chartSub: "$M · key lines",
    drivers: [
      { label: "Revenue", value: "$2.41B", delta: -2, note: "vs $2.46B plan", icon: "dollar", invert: true },
      { label: "Gross margin", value: "22.9%", note: "vs 23.6% plan", icon: "trending", invert: true },
      { label: "EBITDA", value: "$273M", note: "vs $294M plan", icon: "cash", invert: true },
    ],
    chart: () => <BarsChart data={plData} height={340} bars={[{ key: "plan", color: A, name: "Plan" }, { key: "actual", color: B, name: "Actual" }]} />,
    narrative: "Revenue landed ~2% under plan and margin ran ~0.7pts light, compounding to a $21M EBITDA shortfall versus plan ($273M vs $294M). The gap traces to input-cost inflation and overtime; the bridge to the $313M board target layers pricing, mix, OT and procurement on top.",
    table: { title: "P&L detail", sub: "Plan vs actual vs prior year ($M)", head: [{ label: "Line" }, { label: "Plan", num: true }, { label: "Actual", num: true }, { label: "Prior yr", num: true }],
      rows: [["Net revenue", 2460, 2410, 2280], ["Cost of goods sold", -1880, -1860, -1760], ["Gross margin", 580, 552, 522], ["Operating expense", -286, -279, -271], ["EBITDA", 294, 273, 251], ["Operating income", 206, 187, 169]] },
  },
  "service-curve": {
    title: "Service vs Inventory Trade-off", story: "The service curve flattens past ~46 days of stock - beyond that, holding more inventory buys almost no extra service.",
    ask: "What is the service-vs-inventory trade-off and where is the sweet spot?", source: { href: "/inventory", label: "Inventory Planning" },
    icon: "gauge", chartTitle: "Service vs inventory", chartSub: "Achieved service level as a function of days-of-supply",
    drivers: [
      { label: "Target service", value: "98%", note: "line-item fill", icon: "target" },
      { label: "Sweet spot", value: "~44 days", note: "knee of the curve", icon: "gauge" },
      { label: "Diminishing past", value: "46 days", note: "little benefit", icon: "check" },
    ],
    chart: () => <LinesChart data={serviceData} height={340} series={[{ key: "service", color: C, name: "Service %" }]} />,
    narrative: "Service rises steeply with the first ~40 days of cover, then flattens. The 98% target is reached around 44 days; holding past ~46 buys almost nothing. That is why the $1.6M of excess in Replacement Parts (58 days) can be released with no service impact.",
  },
  "po-pipeline": {
    title: "Purchase-Order Pipeline", story: "About $471M of purchase value is in flight across the pipeline, with the largest dollar value sitting in issued and received POs.",
    ask: "What is moving through the procurement pipeline?", source: { href: "/procurement", label: "Procurement" },
    icon: "truck", chartTitle: "PO pipeline value", chartSub: "$M by stage",
    drivers: [
      { label: "In transit", value: "$94M", note: "168 POs", icon: "truck" },
      { label: "Issued", value: "$128M", note: "214 POs", icon: "check" },
      { label: "On-time delivery", value: "94.1%", delta: 0.4, note: "supplier OTD", icon: "gauge" },
    ],
    chart: () => <BarsChart data={poData} height={340} horizontal bars={[{ key: "value", color: B, name: "$M" }]} />,
    narrative: "The pipeline is healthy and balanced, with the bulk of value in issued and received POs. The watch item is not flow but concentration: Dunmore Plastics is single-source on 3 control modules ($6.2M exposure). Qualifying Brightline Motors de-risks the in-transit and issued value tied to that supplier.",
  },
  "capital": {
    title: "Capital Allocation", story: "A $248M envelope across 12 projects. The capacity and automation bets that relieve the Cedar Forge and Kestrel Park bottlenecks earn their place first.",
    ask: "How should I prioritize the capital plan?", source: { href: "/capital", label: "Capital Planning" },
    icon: "building", chartTitle: "Capital allocation by project", chartSub: "Risk-adjusted NPV · $M (top projects)",
    drivers: [
      { label: "Envelope", value: "$248M", note: "12 projects", icon: "building" },
      { label: "Top IRR", value: ">22%", note: "ramp + automation", icon: "trending" },
      { label: "Bottleneck relief", value: "2 sites", note: "Cedar Forge, Kestrel", icon: "factory" },
    ],
    chart: () => <BarsChart data={capData2} height={360} horizontal bars={[{ key: "npv", color: A, name: "NPV $M" }]} />,
    narrative: "The highest-return items - the Brightfield line-3 ramp and the Kestrel Park automation cell (IRR > 22%) - also directly relieve the operating plan's two binding constraints, so they de-risk service while earning their return. Strategic-but-lower-IRR items (energy/decarb) sequence behind them.",
  },
};
