"use client";
import React from "react";
import { PageHead, Kpi, Panel, Badge, Bar } from "@/components/ui";
import { Icon } from "@/components/icons";
import { LinesChart } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { INVENTORY, INV_PROJECTION, SERVICE_CURVE } from "@/lib/datasets";
import { usdCompact, num, pct } from "@/lib/format";

export default function Inventory() {
  const p = usePlatform();
  const totalWc = INVENTORY.reduce((s, r) => s + r.wc, 0);
  const totalEo = INVENTORY.reduce((s, r) => s + r.eo, 0);
  return (
    <>
      <PageHead story={`Service levels are healthy, but cash is trapped in Replacement Parts - about $1.6M can be freed without touching service.`} title="Inventory Planning"
        desc="Balance customer service against working capital — optimized safety stock, projected positions, excess & obsolete, and the cash tied in inventory."
        actions={<button className="btn primary" onClick={() => p.askCopilot("Where can I release working capital from inventory?")}><Icon name="sparkles" size={14} /> Optimize inventory</button>} />

      <div className="grid g-5 fade-up d1">
        <Kpi label="Inventory days" value="42" delta={-3} deltaText="target 38" icon="layers" invert />
        <Kpi label="Fill rate" value="97.4%" delta={0.6} deltaText="vs target 98%" icon="target" />
        <Kpi label="Working capital" value={usdCompact(totalWc)} delta={1.4} deltaText="tied in inventory" icon="cash" invert />
        <Kpi label="Excess & obsolete" value={usdCompact(totalEo)} delta={4.2} deltaText="write-down risk" icon="alert" invert />
        <Kpi label="Inventory turns" value="8.7x" delta={0.3} deltaText="annualized" icon="refresh" />
      </div>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel href="/insight/inventory-days" className="span-2" title="Projected inventory position" sub="Index · projected balance vs safety stock & target" icon="layers">
          <LinesChart data={INV_PROJECTION.slice(18)} height={280} refX={INV_PROJECTION.find((x) => x.isForecast)?.label} series={[
            { key: "projected", color: "#6d74ff", name: "Projected" },
            { key: "target", color: "#3ecf8e", name: "Target", dash: true },
            { key: "safety", color: "#f56d72", name: "Safety stock", dash: true },
          ]} />
        </Panel>
        <Panel href="/insight/service-curve" title="Service vs inventory" sub="Trade-off curve — diminishing returns past ~46 days" icon="target">
          <LinesChart data={SERVICE_CURVE.map((s) => ({ label: `${s.days}d`, service: +(s.service * 100).toFixed(1) }))} height={280} series={[
            { key: "service", color: "#46b6e6", name: "Service %" },
          ]} />
        </Panel>
      </div>

      <Panel href="/insight/inventory-days" title="Inventory by family" sub="On-hand, policy targets, service & working capital" icon="layers" className="mt-m">
        <div className="scroll-x">
          <table className="tbl">
            <thead><tr><th>Family</th><th className="num">On-hand (u)</th><th className="num">Safety stock</th><th className="num">Days</th><th className="num">Target days</th><th>Coverage</th><th className="num">Fill rate</th><th className="num">E&O</th><th className="num">Working cap.</th></tr></thead>
            <tbody>
              {INVENTORY.map((r) => (
                <tr key={r.id}>
                  <td className="strong">{r.family}</td>
                  <td className="num">{num(r.onHand)}</td>
                  <td className="num muted">{num(r.safetyStock)}</td>
                  <td className="num">{r.days}</td>
                  <td className="num muted">{r.targetDays}</td>
                  <td style={{ width: 120 }}><Bar value={r.days} max={70} tone={r.days > r.targetDays + 8 ? "bad" : r.days > r.targetDays ? "warn" : "good"} /></td>
                  <td className="num"><Badge tone={r.fillRate > 0.97 ? "good" : "warn"}>{pct(r.fillRate)}</Badge></td>
                  <td className="num" style={{ color: "var(--warn)" }}>{usdCompact(r.eo)}</td>
                  <td className="num">{usdCompact(r.wc)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bubble ai" style={{ maxWidth: "100%", marginTop: 12 }}>
          <b className="tag-grad">Operi insight · </b>Replacement Parts runs hottest at well above its target days on intermittent demand — the largest single working-capital release opportunity (~$1.6M) with no service impact. Home Appliances and Packaging are near optimal.
        </div>
      </Panel>
    </>
  );
}
