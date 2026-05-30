"use client";
import React, { useMemo } from "react";
import { PageHead, Kpi, Panel, Badge, Bar } from "@/components/ui";
import { Icon } from "@/components/icons";
import { LinesChart, Waterfall, BarsChart } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { FAMILIES, FAMILY_SERIES, MONTHS, HIST_CUTOVER } from "@/lib/data";
import { DEMAND_WATERFALL } from "@/lib/data";
import { runAllForecasts } from "@/lib/forecasting";
import { num } from "@/lib/format";

const PROMOS = [
  { name: "Spring Appliance Promo", family: "Home Appliances", lift: 8.4, start: "Apr", status: "Active" },
  { name: "Outdoor Season Bundle", family: "Outdoor Equipment", lift: 12.1, start: "Jun", status: "Planned" },
  { name: "Packaging Volume Tier", family: "Packaging & Supplies", lift: 3.2, start: "May", status: "Active" },
  { name: "Electronics Trade Promo", family: "Smart Electronics", lift: 6.7, start: "Jul", status: "Planned" },
];

export default function Demand() {
  const p = usePlatform();
  const fam = FAMILIES.find((f) => f.name === p.family) ?? null;

  const trend = useMemo(() => {
    const series = fam ? FAMILY_SERIES[fam.id].units : MONTHS.map((_, i) => FAMILIES.reduce((s, f) => s + FAMILY_SERIES[f.id].units[i], 0));
    return MONTHS.slice(HIST_CUTOVER - 18, HIST_CUTOVER + 6).map((mp) => ({
      label: mp.label,
      actual: mp.isForecast ? null : series[mp.idx],
      consensus: mp.isForecast ? Math.round(series[mp.idx] * 1.02) : null,
      statistical: mp.isForecast ? Math.round(series[mp.idx] * 0.97) : null,
    }));
  }, [fam]);

  const accuracy = useMemo(() => FAMILIES.map((f) => {
    const hist = FAMILY_SERIES[f.id].units.slice(0, HIST_CUTOVER);
    const res = runAllForecasts(hist, 6);
    const en = res.find((r) => r.key === "ensemble")!;
    const naive = res.find((r) => r.key === "ma")!;
    return { family: f.name, mape: en.metrics.mape, bias: en.metrics.bias, conf: en.metrics.confidence, fva: +(naive.metrics.mape - en.metrics.mape).toFixed(1), vol: f.volatility };
  }), []);

  const segMatrix = FAMILIES.map((f) => ({ family: f.name, abc: f.abc, xyz: f.volatility > 0.15 ? "Z" : f.volatility > 0.09 ? "Y" : "X", vol: f.volatility }));

  return (
    <>
      <PageHead story={`Demand is trending up overall, but forecast accuracy slipped on Smart Electronics - here is the consensus number and where judgment is changing it.`} title="Demand Planning"
        desc="Produce the consensus demand signal that drives the connected plan — statistical baseline, planner judgment, promotions and sales intelligence, reconciled to one number."
        actions={<>
          <Badge tone={fam ? "info" : "neutral"}>{fam ? fam.name : "All families"}</Badge>
          <button className="btn primary" onClick={() => p.askCopilot("Why is forecast accuracy down on Smart Electronics?")}><Icon name="sparkles" size={14} /> Accuracy review</button>
        </>} />

      <div className="grid g-4 fade-up d1">
        <Kpi label="Consensus demand" value="110.1" delta={2.1} deltaText="index vs statistical 100" icon="trending" />
        <Kpi label="Forecast accuracy" value="82%" delta={3} deltaText="1 − wMAPE (ensemble)" icon="target" />
        <Kpi label="Forecast bias" value="+1.4%" delta={0} deltaText="near-neutral" icon="gauge" />
        <Kpi label="Forecast value-add" value="+11pts" delta={11} deltaText="vs naive baseline" icon="sparkles" />
      </div>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel href="/insight/demand-signal" className="span-2" title={`Demand signal${fam ? ` · ${fam.name}` : " · all families"}`} sub="Units · actual history, statistical baseline & consensus plan" icon="trending"
          right={<span className="panel-sub">Use the context bar to filter by family</span>}>
          <LinesChart data={trend} height={280} refX={MONTHS[HIST_CUTOVER].label} series={[
            { key: "actual", color: "#eceef4", name: "Actual" },
            { key: "statistical", color: "#46b6e6", name: "Statistical", dash: true },
            { key: "consensus", color: "#6d74ff", name: "Consensus", dash: true },
          ]} />
        </Panel>
        <Panel href="/insight/demand-signal" title="Consensus waterfall" sub="Statistical → consensus (index)" icon="layers">
          <Waterfall data={DEMAND_WATERFALL.map((d, i) => ({ label: d.stage, value: d.value, type: i === 0 ? "start" : i === DEMAND_WATERFALL.length - 1 ? "end" : "pos" }))} height={280} />
        </Panel>
      </div>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel href="/insight/forecast-accuracy" className="span-2" title="Forecast accuracy scorecard" sub="Ensemble model metrics by family (computed live)" icon="target">
          <div className="scroll-x">
            <table className="tbl">
              <thead><tr><th>Family</th><th className="num">wMAPE</th><th className="num">Bias</th><th className="num">FVA vs naive</th><th>Accuracy</th><th className="num">Confidence</th></tr></thead>
              <tbody>
                {accuracy.map((a) => (
                  <tr key={a.family}>
                    <td className="strong">{a.family}</td>
                    <td className="num">{a.mape}%</td>
                    <td className="num"><span className={`delta ${Math.abs(a.bias) < 3 ? "flat" : a.bias > 0 ? "up" : "down"}`}>{a.bias > 0 ? "+" : ""}{a.bias}%</span></td>
                    <td className="num" style={{ color: a.fva > 0 ? "var(--good)" : "var(--bad)" }}>{a.fva > 0 ? "+" : ""}{a.fva}pts</td>
                    <td style={{ width: 130 }}><Bar value={100 - a.mape} tone={a.mape < 15 ? "good" : a.mape < 22 ? "warn" : "bad"} /></td>
                    <td className="num"><Badge tone={a.conf > 75 ? "good" : a.conf > 60 ? "warn" : "bad"}>{a.conf}%</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="ABC / XYZ segmentation" sub="Forecastability vs value" icon="layers">
          {segMatrix.map((s) => (
            <div className="row" key={s.family}>
              <div className="body"><div className="t" style={{ fontSize: 12.5 }}>{s.family}</div><div className="s">Class {s.abc} · {s.xyz}-volatility</div></div>
              <Badge tone={s.xyz === "X" ? "good" : s.xyz === "Y" ? "warn" : "bad"}>{s.xyz}</Badge>
            </div>
          ))}
        </Panel>
      </div>

      <Panel title="Promotions & marketing" sub="Lift plan feeding consensus demand" icon="bolt" className="mt-m">
        <div className="scroll-x">
          <table className="tbl">
            <thead><tr><th>Program</th><th>Family</th><th>Start</th><th className="num">Expected lift</th><th>Status</th></tr></thead>
            <tbody>
              {PROMOS.map((pr) => (
                <tr key={pr.name}>
                  <td className="strong">{pr.name}</td><td className="muted">{pr.family}</td><td className="muted">{pr.start}</td>
                  <td className="num" style={{ color: "var(--good)" }}>+{pr.lift}%</td>
                  <td><Badge tone={pr.status === "Active" ? "good" : "info"}>{pr.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
