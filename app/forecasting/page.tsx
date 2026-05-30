"use client";
import React, { useMemo, useState } from "react";
import { PageHead, Kpi, Panel, Badge, Bar } from "@/components/ui";
import { Icon } from "@/components/icons";
import { ForecastChart } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { FAMILIES, FAMILY_SERIES, MONTHS, HIST_CUTOVER } from "@/lib/data";
import { runAllForecasts, buildForecastChart, METHOD_LABELS } from "@/lib/forecasting";
import { num } from "@/lib/format";

export default function Forecasting() {
  const p = usePlatform();
  const [famId, setFamId] = useState(FAMILIES[0].id);
  const [methods, setMethods] = useState<string[]>(["ensemble", "hw", "sarima"]);
  const fam = FAMILIES.find((f) => f.id === famId)!;
  const horizon = 12;

  const history = useMemo(() => FAMILY_SERIES[famId].units.slice(0, HIST_CUTOVER), [famId]);
  const results = useMemo(() => runAllForecasts(history, horizon), [history]);
  const labels = MONTHS.slice(0, HIST_CUTOVER + horizon).map((m) => m.label);
  const chartRows = useMemo(() => {
    const rows = buildForecastChart(labels, history, HIST_CUTOVER, results, methods);
    return rows.slice(HIST_CUTOVER - 18); // show recent window
  }, [results, methods, history]);

  const best = results.filter((r) => r.key !== "ensemble").slice().sort((a, b) => a.metrics.mape - b.metrics.mape)[0];
  const ensemble = results.find((r) => r.key === "ensemble")!;
  const selectedMeta = METHOD_LABELS.filter((m) => methods.includes(m.key)).map((m) => ({ ...m, color: results.find((r) => r.key === m.key)!.color }));

  const toggle = (k: string) => setMethods((m) => (m.includes(k) ? m.filter((x) => x !== k) : [...m, k]));

  const explanation = `For ${fam.name}, the ensemble blends ${METHOD_LABELS.length - 1} models and lands at ${ensemble.metrics.mape}% wMAPE with ${ensemble.metrics.confidence}% confidence and near-neutral bias (${ensemble.metrics.bias > 0 ? "+" : ""}${ensemble.metrics.bias}%). ${best.name} is the strongest single model (${best.metrics.mape}% wMAPE). This family shows ${fam.seasonalAmp > 0.18 ? "strong" : fam.seasonalAmp > 0.1 ? "moderate" : "mild"} seasonality and ${fam.volatility > 0.15 ? "high" : fam.volatility > 0.09 ? "moderate" : "low"} volatility, so the model leans on ${fam.seasonalAmp > 0.18 ? "Holt-Winters / SARIMA seasonal structure" : "trend and regression drivers"}. The widening interval reflects growing uncertainty across the horizon.`;

  return (
    <>
      <PageHead story={`Eight models compete on every series. The ensemble usually wins - here is where a simpler model is the smarter call, with the confidence to back it.`} title="AI Forecasting Studio"
        desc="A real forecasting workbench — eight models compete and blend, with confidence intervals, accuracy metrics and AI-generated explanations executives can trust."
        actions={<button className="btn primary" onClick={() => p.askCopilot("Explain the forecast for " + fam.name)}><Icon name="sparkles" size={14} /> Explain forecast</button>} />

      <div className="flex between center wrap gap-s fade-up d1">
        <div className="flex wrap gap-s">
          {FAMILIES.map((f) => <button key={f.id} className={`chip ${famId === f.id ? "active" : ""}`} onClick={() => setFamId(f.id)}>{f.name}</button>)}
        </div>
      </div>

      <div className="grid g-4 fade-up d2" style={{ marginTop: 16 }}>
        <Kpi label="Best single model" value={best.name} deltaText={`${best.metrics.mape}% wMAPE`} icon="sparkles" />
        <Kpi label="Ensemble wMAPE" value={`${ensemble.metrics.mape}%`} delta={+(best.metrics.mape - ensemble.metrics.mape).toFixed(1)} deltaText="vs best single" invert icon="target" />
        <Kpi label="Forecast confidence" value={`${ensemble.metrics.confidence}%`} deltaText="ensemble stability" icon="gauge" />
        <Kpi label="Bias" value={`${ensemble.metrics.bias > 0 ? "+" : ""}${ensemble.metrics.bias}%`} deltaText="near-neutral target" icon="trending" />
      </div>

      <Panel href="/insight/forecast-accuracy" title={`Forecast · ${fam.name}`} sub="Actual history, model forecasts and 85% confidence band (ensemble)" icon="sparkles" className="mt-m"
        right={<Badge tone="info">{num(history[history.length - 1])} u last actual</Badge>}>
        <div className="flex wrap gap-s" style={{ marginBottom: 12 }}>
          {METHOD_LABELS.map((m) => {
            const r = results.find((x) => x.key === m.key)!;
            return <button key={m.key} className={`chip ${methods.includes(m.key) ? "active" : ""}`} onClick={() => toggle(m.key)}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: r.color, display: "inline-block" }} /> {m.name}
            </button>;
          })}
        </div>
        <ForecastChart data={chartRows} methods={selectedMeta} height={340} refX={MONTHS[HIST_CUTOVER].label} />
      </Panel>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel href="/insight/forecast-accuracy" className="span-2" title="Model comparison" sub="Accuracy metrics across all eight methods (computed live)" icon="chart">
          <div className="scroll-x">
            <table className="tbl">
              <thead><tr><th>Model</th><th className="num">wMAPE</th><th className="num">RMSE</th><th className="num">Bias</th><th className="num">MAE</th><th className="num">Confidence</th><th>Rank</th></tr></thead>
              <tbody>
                {results.slice().sort((a, b) => a.metrics.mape - b.metrics.mape).map((r, i) => (
                  <tr key={r.key}>
                    <td className="strong"><span style={{ width: 8, height: 8, borderRadius: "50%", background: r.color, display: "inline-block", marginRight: 7 }} />{r.name}</td>
                    <td className="num">{r.metrics.mape}%</td>
                    <td className="num">{num(r.metrics.rmse)}</td>
                    <td className="num"><span className={`delta ${Math.abs(r.metrics.bias) < 3 ? "flat" : r.metrics.bias > 0 ? "up" : "down"}`}>{r.metrics.bias > 0 ? "+" : ""}{r.metrics.bias}%</span></td>
                    <td className="num">{num(r.metrics.mae)}</td>
                    <td className="num"><div style={{ minWidth: 80 }}><Bar value={r.metrics.confidence} tone={r.metrics.confidence > 75 ? "good" : r.metrics.confidence > 60 ? "warn" : "bad"} /></div></td>
                    <td>{i === 0 ? <Badge tone="good">Best</Badge> : r.key === "ensemble" ? <Badge tone="info">Production</Badge> : <span className="faint">#{i + 1}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="AI forecast explanation" sub="Plain-language rationale & confidence" icon="sparkles">
          <div className="bubble ai" style={{ maxWidth: "100%" }}>{explanation}</div>
          <div className="sep" />
          <div className="panel-sub" style={{ marginBottom: 6 }}>Method library</div>
          <div className="flex wrap gap-s">
            {METHOD_LABELS.map((m) => <Badge key={m.key} tone="neutral">{m.name}</Badge>)}
          </div>
        </Panel>
      </div>
    </>
  );
}
