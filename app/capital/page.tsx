"use client";
import React from "react";
import { PageHead, Kpi, Panel, Badge, Bar } from "@/components/ui";
import { Icon } from "@/components/icons";
import { Donut, BarsChart } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { CAPITAL, CAPITAL_ENVELOPE } from "@/lib/datasets";
import { usdCompact, pct } from "@/lib/format";

export default function Capital() {
  const p = usePlatform();
  const committed = CAPITAL.reduce((s, c) => s + c.spent, 0);
  const budgeted = CAPITAL.reduce((s, c) => s + c.budget, 0);
  const avgIrr = CAPITAL.reduce((s, c) => s + c.irr, 0) / CAPITAL.length;
  const totalNpv = CAPITAL.reduce((s, c) => s + c.npv, 0);
  const byCat: Record<string, number> = {};
  CAPITAL.forEach((c) => (byCat[c.category] = (byCat[c.category] || 0) + c.budget));
  const catData = Object.entries(byCat).map(([name, value]) => ({ name, value: Math.round(value / 1e6) }));
  return (
    <>
      <PageHead story={`A $248M envelope across 12 projects. The capacity and automation bets that relieve the bottlenecks earn their place first.`} title="Capital Planning"
        desc="Prioritize and track capital investment against strategic returns — connected to capacity, supply and the operating plan it enables."
        actions={<button className="btn primary" onClick={() => p.askCopilot("Which capital projects should I prioritize?")}><Icon name="sparkles" size={14} /> Prioritize portfolio</button>} />

      <div className="grid g-5 fade-up d1">
        <Kpi label="Capital envelope" value={usdCompact(CAPITAL_ENVELOPE)} deltaText="approved FY budget" icon="building" />
        <Kpi label="Committed" value={usdCompact(committed)} delta={4} deltaText={`of ${usdCompact(budgeted)} requested`} icon="cash" />
        <Kpi label="Portfolio NPV" value={usdCompact(totalNpv)} delta={6} deltaText="risk-adjusted" icon="trending" />
        <Kpi label="Avg IRR" value={pct(avgIrr)} delta={1.2} deltaText="across 12 projects" icon="target" />
        <Kpi label="In execution" value={`${CAPITAL.filter((c) => c.status === "In execution").length}`} deltaText="active projects" icon="bolt" />
      </div>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel href="/insight/capital" className="span-2" title="Capital allocation by category" sub="$M requested budget" icon="building">
          <BarsChart data={catData} height={280} horizontal bars={[{ key: "value", color: "#6d74ff", name: "$M" }]} />
        </Panel>
        <Panel href="/insight/capital" title="Category mix" sub="Share of capital" icon="layers">
          <Donut data={catData} height={280} />
        </Panel>
      </div>

      <Panel title="Capital project portfolio" sub="Ranked by risk-adjusted NPV · budget, returns, status" icon="building" className="mt-m">
        <div className="scroll-x">
          <table className="tbl">
            <thead><tr><th>Project</th><th>Category</th><th>Site</th><th className="num">Budget</th><th className="num">Spent</th><th className="num">NPV</th><th className="num">IRR</th><th className="num">Payback</th><th>Priority</th><th>Status</th></tr></thead>
            <tbody>
              {CAPITAL.map((c) => (
                <tr key={c.id}>
                  <td className="strong">{c.name}</td>
                  <td className="muted">{c.category}</td>
                  <td className="muted">{c.plant}</td>
                  <td className="num">{usdCompact(c.budget)}</td>
                  <td className="num"><div style={{ minWidth: 90 }}><Bar value={c.spent} max={c.budget} /></div></td>
                  <td className="num strong">{usdCompact(c.npv)}</td>
                  <td className="num"><Badge tone={c.irr > 0.22 ? "good" : c.irr > 0.15 ? "warn" : "neutral"}>{pct(c.irr)}</Badge></td>
                  <td className="num">{c.payback} yr</td>
                  <td><Badge tone={c.priority === "High" ? "good" : c.priority === "Medium" ? "warn" : "neutral"}>{c.priority}</Badge></td>
                  <td><Badge tone={c.status === "In execution" ? "info" : c.status === "Approved" ? "good" : "neutral"}>{c.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bubble ai" style={{ maxWidth: "100%", marginTop: 12 }}>
          <b className="tag-grad">Operi insight · </b>The highest-return projects (IRR &gt; 22%) directly relieve the Cedar Forge and Kestrel Park bottlenecks — so prioritizing them de-risks the operating plan as well as maximizing portfolio NPV.
        </div>
      </Panel>
    </>
  );
}
