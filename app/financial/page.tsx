"use client";
import React, { useState } from "react";
import { PageHead, Kpi, Panel, Badge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { Waterfall, TrendArea, Donut } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { PL_LINES, MARGIN_WATERFALL, GAP_TO_TARGET, CASH_SERIES, REVENUE_BY_FAMILY } from "@/lib/datasets";
import { usdCompact, pct } from "@/lib/format";

const TABS = ["Driver P&L", "Margin Bridge", "Gap to Target", "Cash & Working Capital"];

export default function Financial() {
  const p = usePlatform();
  const [tab, setTab] = useState(0);
  return (
    <>
      <PageHead story={`The plan lands about $40M below the EBITDA target. Pricing, product mix, overtime and procurement are the four levers that close the gap.`} title="Financial Planning"
        desc="The money lens on the connected plan. Every operational decision financializes into revenue, margin, cost and cash — reconciled to the consensus plan."
        actions={<button className="btn primary" onClick={() => p.askCopilot("How do I close the EBITDA gap to target?")}><Icon name="sparkles" size={14} /> Close the gap</button>} />

      <div className="grid g-5 fade-up d1">
        <Kpi label="Net revenue" value="$2.41B" delta={5.7} deltaText="vs prior year" icon="dollar" />
        <Kpi label="Gross margin" value="22.9%" delta={0.4} deltaText="$552M" icon="trending" />
        <Kpi label="EBITDA" value="$273M" delta={-2.1} deltaText="target $313M" icon="cash" invert />
        <Kpi label="Operating income" value="$187M" delta={10.7} deltaText="vs PY $169M" icon="target" />
        <Kpi label="Free cash flow" value="$164M" delta={3.1} deltaText="FY estimate" icon="cash" />
      </div>

      <div className="flex gap-s wrap mt-m" style={{ marginBottom: 4 }}>
        {TABS.map((t, i) => <button key={t} className={`chip ${tab === i ? "active" : ""}`} onClick={() => setTab(i)}>{t}</button>)}
      </div>

      {tab === 0 && (
        <div className="grid g-3" style={{ marginTop: 12 }}>
          <Panel href="/insight/pl" className="span-2" title="Driver-based P&L" sub="$ · Plan vs Actual vs Prior Year" icon="dollar">
            <div className="scroll-x">
              <table className="tbl">
                <thead><tr><th>Line</th><th className="num">Plan</th><th className="num">Actual</th><th className="num">Prior Year</th><th className="num">Var to Plan</th></tr></thead>
                <tbody>
                  {PL_LINES.map((l) => {
                    const varr = (l.actual - l.plan) / Math.abs(l.plan);
                    const isSub = l.type === "sub" || l.type === "total";
                    return (
                      <tr key={l.line}>
                        <td className={isSub ? "strong" : ""}>{l.line}</td>
                        <td className="num">{usdCompact(l.plan)}</td>
                        <td className={`num ${isSub ? "strong" : ""}`}>{usdCompact(l.actual)}</td>
                        <td className="num muted">{usdCompact(l.py)}</td>
                        <td className="num"><span className={`delta ${varr >= 0 ? "up" : "down"}`}>{(varr * 100).toFixed(1)}%</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
          <Panel href="/insight/revenue-mix" title="Revenue by family" sub="Margin-weighted contribution" icon="layers">
            <Donut data={REVENUE_BY_FAMILY.map((r) => ({ name: r.name, value: Math.round(r.value / 1e6) }))} height={230} />
            <div className="sep" />
            {REVENUE_BY_FAMILY.slice().sort((a, b) => b.margin - a.margin).slice(0, 3).map((r) => (
              <div className="flex between center" key={r.name} style={{ padding: "5px 0", fontSize: 12 }}>
                <span className="muted">{r.name}</span><Badge tone="good">{pct(r.margin)} margin</Badge>
              </div>
            ))}
          </Panel>
        </div>
      )}

      {tab === 1 && (
        <Panel href="/insight/margin-bridge" title="Margin bridge" sub="$M · prior year → current year, by driver" icon="trending" className="mt-m">
          <Waterfall data={MARGIN_WATERFALL} height={320} />
          <div className="bubble ai" style={{ maxWidth: "100%", marginTop: 10 }}>
            <b className="tag-grad">Operi insight · </b>Price (+$58M) and favorable mix (+$14M) more than offset volume, but input-cost inflation (−$68M) and labor/OT (−$22M) compress the gain. Margin lands +$30M YoY at $552M. The single biggest lever to protect margin is commodity pass-through pricing.
          </div>
        </Panel>
      )}

      {tab === 2 && (
        <Panel href="/insight/ebitda-gap" title="Gap to EBITDA target" sub="$M · bridge from current plan to $313M target" icon="target" className="mt-m">
          <Waterfall data={GAP_TO_TARGET.map((g, i) => ({ label: g.label, value: i === 0 ? g.value : i === GAP_TO_TARGET.length - 1 ? g.value : g.value, type: i === 0 ? "start" : i === GAP_TO_TARGET.length - 1 ? "end" : "pos" }))} height={320} />
          <div className="grid g-4 mt-m">
            <Kpi label="Current plan" value="$273M" icon="dollar" />
            <Kpi label="Identified actions" value="+$40M" icon="bolt" />
            <Kpi label="Target" value="$313M" icon="target" />
            <Kpi label="Gap remaining" value="$0M" delta={0} deltaText="fully bridged" icon="check" />
          </div>
        </Panel>
      )}

      {tab === 3 && (
        <div className="grid g-3" style={{ marginTop: 12 }}>
          <Panel href="/insight/cash" className="span-2" title="Cash flow forecast" sub="$M / month · operating, working capital, free cash flow" icon="cash">
            <TrendArea data={CASH_SERIES.slice(18)} height={280} series={[
              { key: "operating", color: "#3ecf8e", name: "Operating CF" },
              { key: "free", color: "#6d74ff", name: "Free CF" },
              { key: "workingCapital", color: "#f3b54e", name: "WC change" },
            ]} />
          </Panel>
          <div className="grid" style={{ gap: 16, alignContent: "start" }}>
            <Kpi label="Working capital" value="$386M" delta={1.4} deltaText="tied in inventory" icon="cash" invert />
            <Kpi label="DIO / DSO / DPO" value="42 / 51 / 38" deltaText="days" icon="clock" />
            <Kpi label="Cash conversion" value="55 days" delta={-2} deltaText="improving" icon="refresh" invert />
          </div>
        </div>
      )}
    </>
  );
}
