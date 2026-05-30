"use client";
import React, { useState } from "react";
import { PageHead, Panel, Badge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { usePlatform } from "@/lib/store";

const STEPS = [
  { id: 1, name: "Portfolio Review", owner: "Product Mgmt", due: "Day 2", status: "complete", icon: "box",
    summary: "NPI, lifecycle and discontinuations reviewed. 14 active NPI items; 8 SKUs flagged EOL.",
    checks: ["NPI pipeline updated", "Lifecycle status confirmed", "Discontinuations approved", "Cannibalization assumptions logged"] },
  { id: 2, name: "Demand Review", owner: "Demand Planning", due: "Day 4", status: "complete", icon: "trending",
    summary: "Consensus demand finalized at 110.1 (index). Statistical baseline + promotions + sales intelligence reconciled. wMAPE 18%.",
    checks: ["Statistical baseline accepted", "Planner overrides documented", "Promotions loaded", "Consensus signed by Sales"] },
  { id: 3, name: "Supply & Capacity Review", owner: "Supply Planning", due: "Day 6", status: "active", icon: "factory",
    summary: "Feasibility assessed. 1 capacity overload (Cedar Forge Wk32-36) and 1 staffing shortage (Kestrel Park) open. Mitigations drafted.",
    checks: ["Capacity load balanced", "Material feasibility confirmed", "Labor plan reconciled", "Supply exceptions mitigated"] },
  { id: 4, name: "Financial Reconciliation", owner: "FP&A", due: "Day 7", status: "pending", icon: "dollar",
    summary: "Operational plan financializes to $273M EBITDA — $40M below target. Gap-closure bridge in progress.",
    checks: ["P&L reconciled to plan", "Gap-to-target quantified", "Scenarios financialized", "Cash & WC reviewed"] },
  { id: 5, name: "Executive Review & Sign-off", owner: "CSCO / CFO", due: "Day 8", status: "pending", icon: "check",
    summary: "Reconciled plan + open decisions presented for approval and commit. 4 open decisions queued.",
    checks: ["Plan reviewed", "Open decisions resolved", "Actions assigned", "Committed version published"] },
];

const DECISIONS = [
  { id: "D-318", txt: "Authorize 3rd shift at Kestrel Park for Q3 peak", owner: "T. Lindqvist", status: "Pending", impact: "+$1.2M labor" },
  { id: "D-317", txt: "Approve pass-through pricing on component contract renewals", owner: "P. Nasser", status: "Approved", impact: "+$5.4M margin" },
  { id: "D-316", txt: "Qualify Brightline Motors as alternate components supplier", owner: "M. Reyes", status: "Pending", impact: "−$6.2M VaR" },
  { id: "D-315", txt: "Rebalance 1,800 units Home Appliances to Harlow Bend", owner: "S. Okafor", status: "Approved", impact: "Protect $4.8M" },
];

export default function PlanningWorkspace() {
  const p = usePlatform();
  const [sel, setSel] = useState(3);
  const step = STEPS.find((s) => s.id === sel)!;
  const done = STEPS.filter((s) => s.status === "complete").length;
  return (
    <>
      <PageHead story={`Where this month's cycle stands - demand, supply, finance and risk are converging on one consensus plan, five steps from sign-off.`} title="Monthly Planning Workspace"
        desc="The connected IBP cadence — a guided, collaborative cycle from portfolio review to executive sign-off. Cycle 2026-M05, day 6 of 8."
        actions={<>
          <Badge tone="info">Cycle 2026-M05</Badge>
          <button className="btn primary" onClick={() => p.askCopilot("How do I close the EBITDA gap to target?")}><Icon name="sparkles" size={14} /> Draft exec pack</button>
        </>} />

      <Panel title="IBP cadence" sub={`${done} of 5 steps complete · on track for day-8 sign-off`} icon="calendar">
        <div className="flex wrap gap-s" style={{ gap: 10 }}>
          {STEPS.map((s, i) => {
            const tone = s.status === "complete" ? "good" : s.status === "active" ? "warn" : "neutral";
            return (
              <React.Fragment key={s.id}>
                <button onClick={() => setSel(s.id)} className="feed-item" style={{ flex: 1, minWidth: 150, borderColor: sel === s.id ? "var(--violet)" : undefined, background: sel === s.id ? "var(--brand-grad-soft)" : undefined }}>
                  <div className="feed-ic" style={{ background: tone === "good" ? "#3ecf8e22" : tone === "warn" ? "#f3b54e22" : "#71788922", color: tone === "good" ? "#3ecf8e" : tone === "warn" ? "#f3b54e" : "#717889" }}>
                    {s.status === "complete" ? <Icon name="check" size={15} /> : <Icon name={s.icon} size={15} />}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 9.5, letterSpacing: ".1em", color: "var(--t-faint)" }}>STEP {s.id} · {s.due}</div>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--t-hi)" }}>{s.name}</div>
                    <Badge tone={tone as any}>{s.status}</Badge>
                  </div>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </Panel>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel className="span-2" title={`Step ${step.id}: ${step.name}`} sub={`Owner: ${step.owner} · due ${step.due}`} icon={step.icon}
          right={<Badge tone={step.status === "complete" ? "good" : step.status === "active" ? "warn" : "neutral"}>{step.status}</Badge>}>
          <div className="bubble ai" style={{ maxWidth: "100%", marginBottom: 14 }}>
            <b className="tag-grad">Operi summary · </b>{step.summary}
          </div>
          <div className="panel-sub" style={{ marginBottom: 8 }}>Readiness checklist</div>
          {step.checks.map((c, i) => (
            <div className="row" key={i} style={{ padding: "8px 0" }}>
              <div className="feed-ic" style={{ width: 26, height: 26, background: i < (step.status === "complete" ? 4 : step.status === "active" ? 2 : 0) ? "#3ecf8e22" : "#71788922", color: i < (step.status === "complete" ? 4 : step.status === "active" ? 2 : 0) ? "#3ecf8e" : "#717889" }}>
                <Icon name={i < (step.status === "complete" ? 4 : step.status === "active" ? 2 : 0) ? "check" : "clock"} size={13} />
              </div>
              <div className="body"><div className="t" style={{ fontWeight: 500 }}>{c}</div></div>
            </div>
          ))}
          <div className="flex gap-s mt-m">
            <button className="btn primary sm"><Icon name="check" size={13} /> Mark step ready</button>
            <button className="btn sm">Add comment</button>
            <button className="btn sm" onClick={() => p.askCopilot("Prepare the supply and capacity review summary")}><Icon name="sparkles" size={13} /> Ask Operi to prep</button>
          </div>
        </Panel>

        <Panel title="Decision log" sub="Open & resolved this cycle" icon="check">
          {DECISIONS.map((d) => (
            <div className="row" key={d.id}>
              <div className="body">
                <div className="t" style={{ fontSize: 12.5 }}>{d.txt}</div>
                <div className="s">{d.id} · {d.owner} · <span style={{ color: "var(--violet-2)" }}>{d.impact}</span></div>
              </div>
              <Badge tone={d.status === "Approved" ? "good" : "warn"}>{d.status}</Badge>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}
