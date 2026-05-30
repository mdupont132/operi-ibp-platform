/* ============================================================
   OPERI — AI INSIGHTS & ASK OPERI COPILOT (simulated)
   Recommended actions, opportunities, forecast changes, and a
   keyword-driven planning-copilot response engine.
   ============================================================ */

export type Insight = { id: string; kind: "action" | "risk" | "opportunity" | "forecast" | "workforce" | "financial"; title: string; detail: string; impact: string; confidence: number; module: string; href: string };

export const RECOMMENDED_ACTIONS: Insight[] = [
  { id: "A1", kind: "action", title: "Rebalance Home Appliances from Cedar Forge to Harlow Bend", detail: "Cedar Forge assembly line projected at 104% during Wk32-36. Moving ~1,800 units to Harlow Bend (72% loaded) resolves the overload without overtime.", impact: "Protects $4.8M revenue · avoids 2-day slip", confidence: 91, module: "Supply", href: "/supply" },
  { id: "A2", kind: "risk", title: "Qualify alternate components supplier now", detail: "Dunmore Plastics reliability fell to 81% with single-source exposure on 3 control modules. Qualifying Brightline Motors removes a $6.2M single point of failure.", impact: "Removes $6.2M value-at-risk", confidence: 84, module: "Procurement", href: "/procurement" },
  { id: "A3", kind: "workforce", title: "Authorize 3rd shift at Kestrel Park", detail: "Outdoor-equipment fab is 31 FTE short into Q3 peak with OT at 15.6%. A 3rd shift + cross-train from Brightfield caps OT and protects service.", impact: "Caps OT spend ~$1.2M · protects service", confidence: 88, module: "Workforce", href: "/workforce" },
  { id: "A4", kind: "financial", title: "Apply pass-through pricing on component renewals", detail: "Input-cost index +22% erodes Power Tools margin 3.1pts unhedged. Contract pass-through on renewals recovers most of the exposure.", impact: "Protects ~$5.4M margin", confidence: 79, module: "Financial", href: "/financial" },
  { id: "A5", kind: "opportunity", title: "Shift mix toward Outdoor Equipment", detail: "Outdoor Equipment carries 31.8% margin vs 18% network avg and demand is trending +2.6%/yr. Prioritizing this capacity closes part of the EBITDA gap.", impact: "+$11M EBITDA opportunity", confidence: 76, module: "Financial", href: "/financial" },
  { id: "A6", kind: "forecast", title: "Switch Smart Electronics to regression model", detail: "wMAPE rose to 23% on make-to-order electronics. Regression with the sales-pipeline driver outperforms the current ensemble on these 14 items in backtest.", impact: "-8pts forecast error", confidence: 82, module: "Forecasting", href: "/forecasting" },
];

export const OPPORTUNITIES: Insight[] = [
  { id: "O1", kind: "opportunity", title: "Release working capital from spare-parts excess", detail: "Replacement Parts sits at 58 days vs 38 target. Right-sizing replenishment frees ~$1.6M cash with no service impact.", impact: "+$1.6M cash", confidence: 80, module: "Inventory", href: "/inventory" },
  { id: "O2", kind: "opportunity", title: "Accelerate Brightfield ramp ROI", detail: "Brightfield runs at 64% utilization. Pulling demand forward from constrained sites improves network service and ramp economics.", impact: "+2.1pts network service", confidence: 73, module: "Supply", href: "/supply" },
  { id: "O3", kind: "opportunity", title: "Consolidate spend with top-3 component suppliers", detail: "Spend-under-management at 82%. Consolidating tail spend unlocks volume rebates toward the $31M savings target.", impact: "+$7.6M savings runway", confidence: 71, module: "Procurement", href: "/procurement" },
];

export const FORECAST_CHANGES = [
  { family: "Home Appliances", change: 4.2, reason: "Seasonal demand + retail win", conf: 89 },
  { family: "Power Tools", change: -2.1, reason: "Commodity-linked demand softening", conf: 77 },
  { family: "Outdoor Equipment", change: 6.8, reason: "Project pipeline strengthening", conf: 81 },
  { family: "Smart Electronics", change: -3.4, reason: "NPI cannibalization", conf: 68 },
  { family: "Packaging & Supplies", change: 0.9, reason: "Stable contractual demand", conf: 92 },
  { family: "Replacement Parts", change: -5.6, reason: "Over-forecast correction", conf: 74 },
];

// ---- Ask Operi: simulated copilot ----
export const SUGGESTED_QUESTIONS = [
  "What are the top risks this cycle?",
  "Why is forecast accuracy down on Smart Electronics?",
  "How do I close the EBITDA gap to target?",
  "Where is capacity overloaded?",
  "Summarize the workforce constraints.",
  "What happens if demand rises 18%?",
];

type Reply = { match: RegExp; answer: string };
const REPLIES: Reply[] = [
  { match: /top risk|risks? this|biggest risk|exceptions?/i, answer:
    "There are 3 high-severity exceptions driving most of the exposure this cycle:\n\n- Assembly capacity overload at Cedar Forge (Wk32-36) - $4.8M at risk. Recommended: rebalance ~1,800 units to Harlow Bend + weekend shift.\n- Single-source components supplier (Dunmore Plastics) reliability at 81% - $6.2M at risk. Recommended: qualify Brightline Motors.\n- Outdoor-equipment staffing shortage at Kestrel Park (-31 FTE) - $2.9M at risk. Recommended: authorize a 3rd shift.\n\nTotal high-severity value-at-risk ~ $13.9M. I can open the Risk Center filtered to these." },
  { match: /forecast accuracy|smart electronics|electronics|mape|why is forecast/i, answer:
    "Smart Electronics wMAPE rose to ~23% (from ~14%). Drivers: (1) two NPI items are cannibalizing existing models, and (2) the ensemble over-weights Holt-Winters on these low-volume make-to-order series.\n\nIn backtest, a Regression model using the sales-pipeline driver cuts error by ~8 points on the affected 14 SKUs. Recommended: switch those items to Regression and flag them for planner review. Confidence 82%." },
  { match: /ebitda|gap to target|close the gap|margin gap/i, answer:
    "The plan lands at $273M EBITDA vs a $313M target - a $40M gap. The bridge I'd propose:\n\n- Pricing actions: +$14M\n- Mix shift toward Outdoor Equipment (31.8% margin): +$11M\n- Overtime reduction: +$6M\n- Procurement savings (component consolidation): +$9M\n\nThat closes the gap to ~$313M. The largest lever is the Outdoor Equipment mix shift, which also improves network margin structurally." },
  { match: /capacity|overload|bottleneck/i, answer:
    "Capacity is tight at two sites: Kestrel Park (94% util, outdoor-equipment fab) and Cedar Forge (91%, flagship assembly) - the line is projected to breach 100% in Wk32-36. Brightfield is the relief valve at 64% utilization.\n\nRecommended: rebalance Home Appliances volume Cedar Forge->Harlow Bend, and pull outdoor-equipment demand toward Brightfield. This avoids overtime and protects ~$4.8M of revenue." },
  { match: /workforce|labor|staffing|headcount|overtime|shift/i, answer:
    "Workforce summary: network is roughly balanced (+320 FTE buffer) but mal-distributed. Kestrel Park is 31 FTE short into Q3 peak with OT at 15.6% and 17% attrition - the top labor risk. Cedar Forge OT has run 12.4% for 6 weeks (burnout + cost risk).\n\nRecommended actions: 3rd shift at Kestrel Park, cross-train from Brightfield (64% utilized), and cap OT via scheduling. Network workforce risk score is elevated at the two flagship sites." },
  { match: /demand ris|surge|18%|what if|scenario/i, answer:
    "Simulating Demand +18% (the 'Demand Surge' preset): revenue rises to ~$2.86B, but capacity utilization jumps to ~99% and service dips below target. Overtime climbs and inventory days extend with the volume swing. Risk score roughly doubles.\n\nThe balanced response pairs the surge with +8 OT hrs/wk or a capacity add - try the 'Capacity Expansion' preset in Scenario Planning to see margin and service recover. I can open that scenario for you." },
  { match: /inventory|working capital|safety stock|stock/i, answer:
    "Network inventory is ~42 days vs a ~38-day target - about $1.6M of excess concentrated in Replacement Parts (58 days, intermittent demand over-forecast). Home Appliances and Packaging are near target. Right-sizing spare-parts replenishment frees cash with no service impact. The service-vs-inventory curve flattens past ~46 days, so there's little service benefit to holding more." },
  { match: /supplier|procurement|dunmore|single source/i, answer:
    "Procurement: spend-under-management 82%, on-time delivery 94.1%, savings $23.4M of a $31M target. Top supplier risk is Dunmore Plastics (reliability 81%, single-source on 3 control modules) - a $6.2M single point of failure. Recommended: qualify Brightline Motors as an alternate and hold a 3-week strategic buffer. 184 SKUs remain single-sourced network-wide." },
  { match: /capital|capex|project|npv|irr/i, answer:
    "Capital plan: $248M envelope across 12 projects. Highest-return items are the Brightfield line-3 ramp and Kestrel Park automation cell (IRR > 22%). The energy/decarb retrofit is strategic but lower IRR. I'd prioritize capacity and automation projects that directly relieve the Cedar Forge / Kestrel bottlenecks, since those also de-risk the operating plan." },
];

export function askOperi(q: string): string {
  for (const r of REPLIES) if (r.match.test(q)) return r.answer;
  return "Here's what I'm seeing across the connected plan: the cycle is healthy on revenue but carries ~$13.9M of high-severity value-at-risk concentrated in assembly capacity (Cedar Forge), a single-source components supplier, and outdoor-equipment staffing (Kestrel Park). The EBITDA plan is ~$40M below target, closable through pricing, product mix, OT reduction and procurement savings.\n\nAsk me about risks, forecast accuracy, the EBITDA gap, capacity, workforce, inventory, suppliers, capital, or a what-if scenario - and I'll pull the connected numbers.";
}
