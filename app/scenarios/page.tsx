"use client";
import React, { useMemo, useState } from "react";
import { PageHead, Kpi, Panel, Badge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { RadarX, BarsChart } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { simulate, BASELINE, PRESETS, LEVER_META, DEFAULT_LEVERS, Levers } from "@/lib/scenario";
import { usdCompact, pct, num } from "@/lib/format";

function deltaPct(now: number, base: number) { return +(((now - base) / base) * 100).toFixed(1); }

export default function Scenarios() {
  const p = usePlatform();
  const [levers, setLevers] = useState<Levers>({ ...DEFAULT_LEVERS });
  const [activePreset, setActivePreset] = useState("base");
  const out = useMemo(() => simulate(levers), [levers]);

  const setLever = (k: keyof Levers, v: number) => { setLevers((l) => ({ ...l, [k]: v })); setActivePreset("custom"); };
  const applyPreset = (id: string) => { const pr = PRESETS.find((x) => x.id === id)!; setLevers({ ...pr.levers }); setActivePreset(id); };

  const radar = [
    { axis: "Revenue", base: 80, scenario: Math.min(100, 80 * (out.revenue / BASELINE.revenue)) },
    { axis: "Margin", base: 80, scenario: Math.min(100, 80 * (out.marginPct / BASELINE.marginPct)) },
    { axis: "Service", base: 80, scenario: Math.min(100, 80 * (out.serviceLevel / BASELINE.serviceLevel)) },
    { axis: "Capacity", base: 80, scenario: Math.min(100, 80 * (out.capacityUtil / BASELINE.capacityUtil)) },
    { axis: "Cash", base: 80, scenario: Math.min(100, 80 * (BASELINE.workingCapital / out.workingCapital)) },
    { axis: "Low risk", base: 80, scenario: Math.min(100, 80 * (BASELINE.riskScore / out.riskScore)) },
  ];

  const compare = PRESETS.map((pr) => ({ name: pr.name, o: simulate(pr.levers) }));

  const metrics = [
    { label: "Revenue", val: usdCompact(out.revenue), d: deltaPct(out.revenue, BASELINE.revenue), icon: "dollar", invert: false },
    { label: "Margin %", val: pct(out.marginPct), d: +((out.marginPct - BASELINE.marginPct) * 100).toFixed(1), icon: "trending", invert: false, abs: true },
    { label: "Capacity util", val: pct(out.capacityUtil), d: deltaPct(out.capacityUtil, BASELINE.capacityUtil), icon: "gauge", invert: true },
    { label: "Inventory days", val: `${out.inventoryDays}`, d: deltaPct(out.inventoryDays, BASELINE.inventoryDays), icon: "layers", invert: true },
    { label: "Labor cost", val: usdCompact(out.laborCost), d: deltaPct(out.laborCost, BASELINE.laborCost), icon: "users", invert: true },
    { label: "Overtime", val: pct(out.otPct), d: +((out.otPct - BASELINE.otPct) * 100).toFixed(1), icon: "clock", invert: true, abs: true },
    { label: "Service level", val: pct(out.serviceLevel), d: +((out.serviceLevel - BASELINE.serviceLevel) * 100).toFixed(1), icon: "target", invert: false, abs: true },
    { label: "Working capital", val: usdCompact(out.workingCapital), d: deltaPct(out.workingCapital, BASELINE.workingCapital), icon: "cash", invert: true },
    { label: "Risk score", val: `${out.riskScore}`, d: deltaPct(out.riskScore, BASELINE.riskScore), icon: "shield", invert: true },
  ];

  return (
    <>
      <PageHead story={`Pull a lever - demand, cost or capacity - and watch revenue, margin, service and risk move together on one connected model.`} title="Scenario Planning"
        desc="Branch the plan, move the levers, and watch revenue, margin, capacity, inventory, labor, service, working capital and risk recompute concurrently — explainable cause and effect."
        actions={<>
          <button className="btn" onClick={() => applyPreset("base")}><Icon name="refresh" size={14} /> Reset</button>
          <button className="btn primary"><Icon name="check" size={14} /> Promote scenario</button>
        </>} />

      <div className="flex wrap gap-s fade-up d1">
        {PRESETS.map((pr) => <button key={pr.id} className={`chip ${activePreset === pr.id ? "active" : ""}`} onClick={() => applyPreset(pr.id)}>{pr.name}</button>)}
        {activePreset === "custom" && <Badge tone="info">Custom scenario</Badge>}
      </div>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel title="Scenario levers" sub="Drag to model assumptions — outputs update instantly" icon="branch">
          {LEVER_META.map((lm) => (
            <div key={lm.key} style={{ marginBottom: 14 }}>
              <div className="flex between center" style={{ fontSize: 12, marginBottom: 5 }}>
                <span className="muted">{lm.label}</span>
                <b className="mono">{levers[lm.key] > 0 && lm.min < 0 ? "+" : ""}{levers[lm.key]}{lm.unit === "%" ? "%" : ` ${lm.unit}`}</b>
              </div>
              <input type="range" min={lm.min} max={lm.max} step={lm.step} value={levers[lm.key]}
                onChange={(e) => setLever(lm.key, +e.target.value)} style={{ width: "100%", accentColor: "#6d74ff" }} />
            </div>
          ))}
          <div className="bubble ai" style={{ maxWidth: "100%", marginTop: 6 }}>
            <b className="tag-grad">Operi · </b>{PRESETS.find((x) => x.id === activePreset)?.desc ?? "Custom assumptions applied. Effects cascade across the connected plan."}
          </div>
        </Panel>

        <Panel className="span-2" title="Scenario impact" sub="vs Plan of Record — concurrent recalculation" icon="bolt">
          <div className="grid g-3">
            {metrics.map((m) => (
              <Kpi key={m.label} label={m.label} value={m.val} icon={m.icon}
                delta={(m as any).abs ? m.d : m.d} invert={m.invert}
                deltaText={(m as any).abs ? "pts vs base" : "vs base"} />
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel title="Balanced outcome" sub="Scenario vs baseline across dimensions (higher = better)" icon="gauge">
          <RadarX data={radar} height={300} keys={[
            { key: "base", color: "#6d74ff", name: "Baseline" },
            { key: "scenario", color: "#3ecf8e", name: "Scenario" },
          ]} />
        </Panel>
        <Panel className="span-2" title="Preset comparison" sub="Key outcomes across saved scenarios" icon="branch">
          <div className="scroll-x">
            <table className="tbl">
              <thead><tr><th>Outcome</th>{compare.map((c) => <th key={c.name} className="num">{c.name}</th>)}</tr></thead>
              <tbody>
                <tr><td className="strong">Revenue</td>{compare.map((c) => <td key={c.name} className="num">{usdCompact(c.o.revenue)}</td>)}</tr>
                <tr><td className="strong">Margin %</td>{compare.map((c) => <td key={c.name} className="num">{pct(c.o.marginPct)}</td>)}</tr>
                <tr><td className="strong">Capacity util</td>{compare.map((c) => <td key={c.name} className="num" style={{ color: c.o.capacityUtil > 0.95 ? "var(--bad)" : undefined }}>{pct(c.o.capacityUtil)}</td>)}</tr>
                <tr><td className="strong">Service</td>{compare.map((c) => <td key={c.name} className="num" style={{ color: c.o.serviceLevel < 0.96 ? "var(--bad)" : "var(--good)" }}>{pct(c.o.serviceLevel)}</td>)}</tr>
                <tr><td className="strong">Inventory days</td>{compare.map((c) => <td key={c.name} className="num">{c.o.inventoryDays}</td>)}</tr>
                <tr><td className="strong">Overtime</td>{compare.map((c) => <td key={c.name} className="num">{pct(c.o.otPct)}</td>)}</tr>
                <tr><td className="strong">Working capital</td>{compare.map((c) => <td key={c.name} className="num">{usdCompact(c.o.workingCapital)}</td>)}</tr>
                <tr><td className="strong">Risk score</td>{compare.map((c) => <td key={c.name} className="num"><Badge tone={c.o.riskScore > 60 ? "bad" : c.o.riskScore > 40 ? "warn" : "good"}>{c.o.riskScore}</Badge></td>)}</tr>
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}
