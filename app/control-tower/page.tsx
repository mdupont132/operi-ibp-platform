"use client";
import React from "react";
import { PageHead, Kpi, Panel, Badge, StatusDot, Bar } from "@/components/ui";
import { Icon } from "@/components/icons";
import { TrendArea, RadarX, Donut } from "@/components/charts";
import { InsightFeed } from "@/components/InsightFeed";
import { usePlatform } from "@/lib/store";
import { MONTHS, HIST_CUTOVER, TOTAL_REVENUE, PLANTS, COMPANY } from "@/lib/data";
import { REVENUE_BY_FAMILY } from "@/lib/datasets";
import { RECOMMENDED_ACTIONS, OPPORTUNITIES, FORECAST_CHANGES } from "@/lib/insights";
import { usd, usdCompact, num, pct } from "@/lib/format";

const revRows = MONTHS.slice(HIST_CUTOVER - 18, HIST_CUTOVER + 6).map((mp) => ({
  label: mp.label,
  revenue: Math.round(TOTAL_REVENUE[mp.idx] / 1e6),
  target: Math.round((TOTAL_REVENUE[mp.idx] / 1e6) * 1.04),
}));

const healthRadar = [
  { axis: "Service", plan: 88, target: 95 },
  { axis: "Cost", plan: 82, target: 90 },
  { axis: "Cash", plan: 76, target: 88 },
  { axis: "Capacity", plan: 71, target: 85 },
  { axis: "Labor", plan: 79, target: 90 },
  { axis: "Risk", plan: 68, target: 85 },
];

function NetworkGrid() {
  const p = usePlatform();
  return (
    <div className="site-grid">
      {PLANTS.map((s) => {
        const active = p.plant === s.name;
        const tone = s.status === "risk" ? "bad" : s.status === "watch" ? "warn" : "good";
        return (
          <button key={s.id} className={`site-card ${active ? "active" : ""}`}
            onClick={() => p.setPlant(active ? "All" : s.name)}
            title={`Filter the platform to ${s.name}`}>
            <div className="flex between center">
              <span className="site-name">{s.name}</span>
              <StatusDot status={s.status} />
            </div>
            <div className="site-role">{s.role}</div>
            <div style={{ marginTop: 10 }}>
              <div className="flex between" style={{ fontSize: 11, marginBottom: 5 }}>
                <span className="muted">Capacity load</span><b>{pct(s.util)}</b>
              </div>
              <Bar value={s.util * 100} tone={tone as any} />
            </div>
            <div className="site-stats">
              <span className="muted">Service <b className="hi">{pct(s.serviceLevel)}</b></span>
              <span className="muted">Overtime <b className="hi">{pct(s.otPct)}</b></span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default function ControlTower() {
  const p = usePlatform();
  return (
    <>
      <PageHead story={`Revenue is on track, but ~$13.9M is at risk across three hotspots: Cedar Forge capacity, a single-source supplier, and Kestrel Park staffing. Here is the whole network at a glance.`} title="Executive Control Tower"
        desc={`Connected, real-time health of the integrated plan across ${COMPANY.name}'s ${COMPANY.plants} sites — service, cost, cash, capacity, labor and risk in one command center.`}
        actions={<>
          <button className="btn" onClick={() => p.askCopilot("What are the top risks this cycle?")}><Icon name="sparkles" size={14} /> Brief me</button>
          <button className="btn primary"><Icon name="check" size={14} /> Approve plan</button>
        </>} />

      <div className="grid g-5 fade-up d1">
        <Kpi label="Service level" value="97.4%" delta={0.6} deltaText="vs target 98%" icon="target" />
        <Kpi label="Revenue (FY)" value={COMPANY.fyRevenueLabel} delta={4.2} deltaText="vs prior year" icon="dollar" />
        <Kpi label="EBITDA" value="$273M" delta={-2.1} deltaText="$40M below target" icon="cash" invert />
        <Kpi label="Inventory days" value="42" delta={-3} deltaText="target 38" icon="layers" invert />
        <Kpi label="Forecast confidence" value="81%" delta={3} deltaText="ensemble model" icon="sparkles" />
      </div>
      <div className="grid g-5 fade-up d2" style={{ marginTop: 16 }}>
        <Kpi label="Capacity utilization" value="84%" delta={2} deltaText="2 sites > 90%" icon="gauge" />
        <Kpi label="Overtime cost" value="$42.8M" delta={6.4} deltaText="OT at 10.4%" icon="clock" invert />
        <Kpi label="Working capital" value="$386M" delta={1.4} deltaText="tied in inventory" icon="cash" invert />
        <Kpi label="Open high risks" value="3" delta={0} deltaText="of 8 exceptions" icon="alert" />
        <Kpi label="Value at risk" value="$13.9M" delta={0} deltaText="this planning cycle" icon="shield" invert />
      </div>

      <div className="grid g-3 fade-up d3" style={{ marginTop: 16 }}>
        <Panel href="/insight/capacity" className="span-2" title="Manufacturing network" sub="Click a site to filter the whole platform · color = site status" icon="factory"
          right={<Badge tone="info"><span className="live-dot" /> Live</Badge>}>
          <NetworkGrid />
        </Panel>
        <Panel href="/insight/health" title="Integrated health" sub="Plan vs target across dimensions" icon="gauge">
          <RadarX data={healthRadar} height={300} keys={[
            { key: "plan", color: "#6d74ff", name: "Plan" },
            { key: "target", color: "#3ecf8e", name: "Target" },
          ]} />
        </Panel>
      </div>

      <div className="grid g-3 fade-up" style={{ marginTop: 16 }}>
        <Panel href="/insight/revenue" className="span-2" title="Revenue vs target" sub="$M · trailing 18 months + plan horizon" icon="trending">
          <TrendArea data={revRows} height={260} series={[
            { key: "revenue", color: "#6d74ff", name: "Revenue" },
            { key: "target", color: "#46b6e6", name: "Target" },
          ]} />
        </Panel>
        <Panel href="/insight/revenue-mix" title="Revenue mix" sub="Trailing 12 months by family" icon="layers">
          <Donut data={REVENUE_BY_FAMILY.map((r) => ({ name: r.name, value: Math.round(r.value / 1e6) }))} height={260} />
        </Panel>
      </div>

      <div className="grid g-3 fade-up" style={{ marginTop: 16 }}>
        <Panel className="span-2" title="Recommended actions" sub="AI-prioritized across the connected plan" icon="bolt"
          right={<button className="btn ghost sm" onClick={() => p.askCopilot("Summarize the recommended actions and their financial impact")}><Icon name="sparkles" size={13} /> Explain</button>}>
          <InsightFeed items={RECOMMENDED_ACTIONS} />
        </Panel>
        <div className="grid" style={{ gap: 16, alignContent: "start" }}>
          <Panel title="Forecast changes" sub="vs prior cycle" icon="sparkles">
            {FORECAST_CHANGES.map((f) => (
              <div className="row" key={f.family}>
                <div className="body">
                  <div className="t">{f.family}</div>
                  <div className="s">{f.reason}</div>
                </div>
                <div className="right">
                  <div className={`delta ${f.change >= 0 ? "up" : "down"}`}>{f.change >= 0 ? "+" : ""}{f.change}%</div>
                  <div className="faint" style={{ fontSize: 10.5 }}>{f.conf}% conf</div>
                </div>
              </div>
            ))}
          </Panel>
          <Panel title="Opportunities" sub="Upside the AI is tracking" icon="target">
            <InsightFeed items={OPPORTUNITIES} compact />
          </Panel>
        </div>
      </div>
    </>
  );
}
