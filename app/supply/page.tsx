"use client";
import React from "react";
import { PageHead, Kpi, Panel, Badge, Bar, StatusDot } from "@/components/ui";
import { Icon } from "@/components/icons";
import { BarsChart, LinesChart } from "@/components/charts";
import { InsightFeed } from "@/components/InsightFeed";
import { usePlatform } from "@/lib/store";
import { PLANTS, MONTHS, HIST_CUTOVER, FAMILIES, FAMILY_SERIES } from "@/lib/data";
import { EXCEPTIONS } from "@/lib/datasets";
import { RECOMMENDED_ACTIONS } from "@/lib/insights";
import { pct, num } from "@/lib/format";

const WEEKS = Array.from({ length: 12 }, (_, i) => `W${30 + i}`);
function loadColor(v: number) {
  if (v >= 1.0) return "#f56d72";
  if (v >= 0.92) return "#f3b54e";
  if (v >= 0.75) return "#3ecf8e";
  return "#5aa9f7";
}

const balance = MONTHS.slice(HIST_CUTOVER, HIST_CUTOVER + 12).map((mp, i) => {
  const demand = FAMILIES.reduce((s, f) => s + FAMILY_SERIES[f.id].units[mp.idx], 0);
  const supply = Math.round(demand * (0.97 + Math.sin(i / 3) * 0.05));
  return { label: mp.label, demand: Math.round(demand / 1000), supply: Math.round(supply / 1000) };
});

export default function Supply() {
  const p = usePlatform();
  const supplyEx = EXCEPTIONS.filter((e) => e.module === "Supply");
  const supplyActions = RECOMMENDED_ACTIONS.filter((a) => a.module === "Supply");
  return (
    <>
      <PageHead story={`Two plants are running hot and one is the relief valve. Can the network actually build the demand plan, and where does it break first?`} title="Supply Planning"
        desc="Match demand to a feasible, labor-aware supply plan across the 8-site network — capacity, materials and production schedule reconciled concurrently."
        actions={<button className="btn primary" onClick={() => p.askCopilot("Where is capacity overloaded?")}><Icon name="sparkles" size={14} /> Resolve overloads</button>} />

      <div className="grid g-5 fade-up d1">
        <Kpi label="Plan attainment" value="96.2%" delta={1.1} deltaText="schedule adherence" icon="check" />
        <Kpi label="Capacity utilization" value="84%" delta={2} deltaText="network average" icon="gauge" />
        <Kpi label="Line-item fill" value="97.4%" delta={0.6} deltaText="target 98%" icon="target" />
        <Kpi label="Capacity exceptions" value="3" delta={0} deltaText="2 high severity" icon="alert" invert />
        <Kpi label="Expedite events" value="11" delta={-25} deltaText="vs prior cycle" icon="truck" invert />
      </div>

      <Panel href="/insight/capacity" title="Capacity load heatmap" sub="Projected line load vs available · plant × week (peak season)" icon="factory" className="mt-m"
        right={<div style={{ display: "flex", gap: 10, fontSize: 10.5, color: "var(--t-lo)" }}>
          <span><span style={{ color: "#5aa9f7" }}>●</span> &lt;75%</span><span><span style={{ color: "#3ecf8e" }}>●</span> 75-92%</span><span><span style={{ color: "#f3b54e" }}>●</span> 92-100%</span><span><span style={{ color: "#f56d72" }}>●</span> &gt;100%</span>
        </div>}>
        <div className="scroll-x">
          <table className="tbl" style={{ minWidth: 720 }}>
            <thead><tr><th>Plant</th>{WEEKS.map((w) => <th key={w} className="num">{w}</th>)}</tr></thead>
            <tbody>
              {PLANTS.map((pl) => (
                <tr key={pl.id}>
                  <td className="strong"><StatusDot status={pl.status} /> {pl.name}</td>
                  {WEEKS.map((w, i) => {
                    const load = Math.max(0.4, pl.util + Math.sin((i + pl.lat) / 3) * 0.12 + (pl.status === "risk" ? 0.08 : 0));
                    return <td key={w} className="num" style={{ padding: 4 }}>
                      <div title={`${pl.name} ${w}: ${pct(load)}`} style={{ height: 26, borderRadius: 6, background: `${loadColor(load)}33`, border: `1px solid ${loadColor(load)}`, color: loadColor(load), fontSize: 10.5, display: "grid", placeItems: "center", fontWeight: 600 }}>{Math.round(load * 100)}</div>
                    </td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel href="/insight/capacity" className="span-2" title="Supply–demand balance" sub="000 units / month · plan horizon" icon="layers">
          <BarsChart data={balance} height={260} bars={[
            { key: "demand", color: "#6d74ff", name: "Demand" },
            { key: "supply", color: "#3ecf8e", name: "Supply" },
          ]} />
        </Panel>
        <Panel href="/insight/capacity" title="Site utilization" sub="Capacity load by plant" icon="gauge">
          {PLANTS.map((pl) => (
            <div key={pl.id} style={{ marginBottom: 11 }}>
              <div className="flex between center" style={{ fontSize: 12, marginBottom: 4 }}>
                <span><StatusDot status={pl.status} /> {pl.name}</span><b>{pct(pl.util)}</b>
              </div>
              <Bar value={pl.util * 100} tone={pl.util >= 0.92 ? "bad" : pl.util >= 0.85 ? "warn" : "good"} />
            </div>
          ))}
        </Panel>
      </div>

      <div className="grid g-2" style={{ marginTop: 16 }}>
        <Panel href="/insight/value-at-risk" title="Supply exceptions" sub="Capacity & material imbalances" icon="alert">
          {supplyEx.map((e) => (
            <div className="row" key={e.id}>
              <div className="feed-ic" style={{ background: e.severity === "high" ? "#f56d7222" : "#f3b54e22", color: e.severity === "high" ? "#f56d72" : "#f3b54e" }}><Icon name="alert" size={15} /></div>
              <div className="body"><div className="t" style={{ fontSize: 12.5 }}>{e.title}</div><div className="s">{e.rec}</div></div>
              <Badge tone={e.severity === "high" ? "bad" : "warn"}>{e.severity}</Badge>
            </div>
          ))}
        </Panel>
        <Panel title="Recommended supply actions" sub="AI-generated, scenario-tested" icon="bolt">
          <InsightFeed items={supplyActions} />
        </Panel>
      </div>
    </>
  );
}
