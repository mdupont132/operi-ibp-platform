"use client";
import React, { useMemo, useState } from "react";
import { PageHead, Kpi, Panel, Badge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { BarsChart, TrendArea } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { FAMILIES, FAMILY_SERIES, MONTHS, HIST_CUTOVER } from "@/lib/data";
import { PL_LINES, REVENUE_BY_FAMILY } from "@/lib/datasets";
import { usdCompact } from "@/lib/format";

const PACKS = [
  { name: "S&OP / IBP Review Pack", desc: "Full cycle deck — demand, supply, financial reconciliation, exec summary.", icon: "calendar", pages: 24 },
  { name: "Financial Performance Pack", desc: "P&L, margin bridge, gap-to-target, cash & working capital.", icon: "dollar", pages: 18 },
  { name: "Supply & Inventory Health", desc: "Capacity, fill rate, inventory days, E&O and service.", icon: "factory", pages: 16 },
  { name: "Workforce & Labor Report", desc: "Headcount, utilization, overtime, productivity, risk.", icon: "users", pages: 12 },
  { name: "Forecast Accuracy Pack", desc: "Model performance, bias, FVA and confidence by family.", icon: "sparkles", pages: 10 },
  { name: "Risk & Exception Digest", desc: "Open exceptions, value-at-risk and mitigation status.", icon: "shield", pages: 8 },
];

const METRICS = ["Revenue", "Units", "Margin"];

export default function Reporting() {
  const p = usePlatform();
  const [metric, setMetric] = useState("Revenue");

  const explorer = useMemo(() => {
    return FAMILIES.map((f) => {
      const last12 = FAMILY_SERIES[f.id].units.slice(HIST_CUTOVER - 12, HIST_CUTOVER);
      const units = last12.reduce((s, x) => s + x, 0);
      const revenue = units * f.price;
      const value = metric === "Units" ? Math.round(units / 1000) : metric === "Margin" ? Math.round(revenue * f.grossMargin / 1e6) : Math.round(revenue / 1e6);
      return { label: f.name, value };
    });
  }, [metric]);

  const trend = MONTHS.slice(HIST_CUTOVER - 18, HIST_CUTOVER).map((mp) => ({
    label: mp.label, value: Math.round(FAMILIES.reduce((s, f) => s + FAMILY_SERIES[f.id].units[mp.idx] * f.price, 0) / 1e6),
  }));

  return (
    <>
      <PageHead story={`Every plan in board-ready form - the standard packs and metrics leadership reviews each cycle.`} title="Reporting & Analytics"
        desc="Curated report packs and self-service exploration across the entire planning model — plan-vs-actual variance, a governed KPI catalog and one-click exports."
        actions={<><button className="btn"><Icon name="chart" size={14} /> Export PDF</button><button className="btn primary"><Icon name="bolt" size={14} /> Schedule</button></>} />

      <Panel title="Report packs" sub="Board-grade outputs generated from live plan data" icon="chart">
        <div className="grid g-3">
          {PACKS.map((pk) => (
            <div key={pk.name} className="feed-item">
              <div className="feed-ic" style={{ background: "var(--brand-grad-soft)", color: "#6d74ff" }}><Icon name={pk.icon} size={16} /></div>
              <div style={{ flex: 1 }}>
                <div className="flex between center"><div style={{ fontWeight: 600, fontSize: 13 }}>{pk.name}</div><Badge tone="neutral">{pk.pages}p</Badge></div>
                <div className="panel-sub" style={{ marginTop: 3 }}>{pk.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel className="span-2" title="Ad-hoc explorer" sub="Self-service analysis across the planning model" icon="chart"
          right={<div className="flex gap-s">{METRICS.map((m) => <button key={m} className={`chip ${metric === m ? "active" : ""}`} onClick={() => setMetric(m)}>{m}</button>)}</div>}>
          <BarsChart data={explorer} height={280} bars={[{ key: "value", color: "#6d74ff", name: metric === "Units" ? "000 units" : "$M" }]} />
        </Panel>
        <Panel title="Revenue trend" sub="$M · trailing 18 months" icon="trending">
          <TrendArea data={trend} height={280} hideLegend series={[{ key: "value", color: "#46b6e6", name: "Revenue $M" }]} />
        </Panel>
      </div>

      <div className="grid g-2" style={{ marginTop: 16 }}>
        <Panel title="Plan vs actual variance" sub="$ · current fiscal year" icon="target">
          <div className="scroll-x">
            <table className="tbl">
              <thead><tr><th>Line</th><th className="num">Plan</th><th className="num">Actual</th><th className="num">Variance</th></tr></thead>
              <tbody>
                {PL_LINES.map((l) => {
                  const v = (l.actual - l.plan) / Math.abs(l.plan);
                  return <tr key={l.line}><td className="strong">{l.line}</td><td className="num">{usdCompact(l.plan)}</td><td className="num">{usdCompact(l.actual)}</td>
                    <td className="num"><span className={`delta ${v >= 0 ? "up" : "down"}`}>{(v * 100).toFixed(1)}%</span></td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="KPI catalog" sub="Governed definitions with lineage" icon="layers">
          {[
            { k: "Forecast accuracy", d: "1 − weighted MAPE (ensemble), volume-weighted by family" },
            { k: "Fill rate", d: "Line items shipped complete ÷ line items ordered" },
            { k: "Inventory days (DIO)", d: "Avg inventory ÷ daily COGS, by family/plant" },
            { k: "Capacity utilization", d: "Required labor-hours ÷ available labor-hours" },
            { k: "EBITDA", d: "Operating income before depreciation & amortization" },
            { k: "Workforce risk score", d: "Composite: attrition, absenteeism, OT, skills, gap" },
          ].map((x) => (
            <div className="row" key={x.k}>
              <div className="body"><div className="t" style={{ fontSize: 12.5 }}>{x.k}</div><div className="s">{x.d}</div></div>
              <Badge tone="good"><Icon name="check" size={11} /> Governed</Badge>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}
