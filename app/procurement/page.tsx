"use client";
import React from "react";
import { PageHead, Kpi, Panel, Badge, Bar } from "@/components/ui";
import { Icon } from "@/components/icons";
import { LinesChart, BarsChart } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { COMMODITY_INDEX, PO_PIPELINE, MATERIAL_COVERAGE, PROCUREMENT_KPIS } from "@/lib/datasets";
import { usdCompact, pct, num } from "@/lib/format";

export default function Procurement() {
  const p = usePlatform();
  const k = PROCUREMENT_KPIS;
  return (
    <>
      <PageHead story={`Spend is mostly under control, but one single-source supplier is a $6.2M exposure - and input costs are climbing.`} title="Procurement & Supplier Planning"
        desc="Manage supplier capacity, lead times, material risk and commodity exposure — connected to the supply plan's material requirements."
        actions={<button className="btn primary" onClick={() => p.askCopilot("What is the top supplier risk?")}><Icon name="sparkles" size={14} /> Supplier risk review</button>} />

      <div className="grid g-5 fade-up d1">
        <Kpi label="Spend under mgmt" value={pct(k.spendUnderMgmt)} delta={3} deltaText="of addressable spend" icon="truck" />
        <Kpi label="Savings YTD" value={usdCompact(k.savingsYtd)} delta={8} deltaText={`target ${usdCompact(k.savingsTarget)}`} icon="dollar" />
        <Kpi label="On-time delivery" value={pct(k.onTimeDelivery)} delta={0.4} deltaText="supplier OTD" icon="check" />
        <Kpi label="Avg supplier risk" value={`${k.supplierRiskAvg}`} delta={-2} deltaText="composite score" icon="shield" invert />
        <Kpi label="Single-source SKUs" value={num(k.singleSourceSkus)} delta={-6} deltaText="exposure reducing" icon="alert" invert />
      </div>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel href="/insight/input-cost" className="span-2" title="Input cost index" sub="Indexed to 100 · metals, motors & drives, electronics (plan horizon shaded)" icon="trending">
          <LinesChart data={COMMODITY_INDEX.slice(18)} height={280} refX={COMMODITY_INDEX.find((x) => x.isForecast)?.label} series={[
            { key: "metals", color: "#6d74ff", name: "Metals" },
            { key: "motors", color: "#46b6e6", name: "Motors & drives" },
            { key: "electronics", color: "#f3b54e", name: "Electronics" },
          ]} />
          <div className="bubble ai" style={{ maxWidth: "100%", marginTop: 10 }}>
            <b className="tag-grad">Operi insight · </b>The motors &amp; drives index is the steepest mover and the primary margin threat on Power Tools. Pass-through pricing on contract renewals recovers most of the exposure; an index hedge is the alternative.
          </div>
        </Panel>
        <Panel href="/insight/po-pipeline" title="PO pipeline" sub="Count & value by stage" icon="truck">
          <BarsChart data={PO_PIPELINE.map((s) => ({ label: s.stage, count: s.count }))} height={280} horizontal bars={[{ key: "count", color: "#46b6e6", name: "POs" }]} />
        </Panel>
      </div>

      <Panel title="Supplier risk & material coverage" sub="Lead time, reliability, single-source exposure and spend" icon="shield" className="mt-m">
        <div className="scroll-x">
          <table className="tbl">
            <thead><tr><th>Supplier</th><th>Category</th><th className="num">Lead time</th><th className="num">Reliability</th><th className="num">Coverage</th><th>Source</th><th className="num">Spend</th><th>Risk</th></tr></thead>
            <tbody>
              {MATERIAL_COVERAGE.map((m) => (
                <tr key={m.supplier}>
                  <td className="strong">{m.supplier}</td>
                  <td className="muted">{m.category}</td>
                  <td className="num">{m.leadTime} wk</td>
                  <td className="num"><Badge tone={m.reliability > 0.92 ? "good" : m.reliability > 0.85 ? "warn" : "bad"}>{pct(m.reliability)}</Badge></td>
                  <td className="num">{m.coverageDays} d</td>
                  <td>{m.single ? <Badge tone="bad">Single</Badge> : <Badge tone="good">Multi</Badge>}</td>
                  <td className="num">{usdCompact(m.spend)}</td>
                  <td style={{ width: 120 }}><Bar value={m.risk} tone={m.risk > 60 ? "bad" : m.risk > 40 ? "warn" : "good"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
