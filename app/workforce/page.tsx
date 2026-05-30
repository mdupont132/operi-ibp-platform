"use client";
import React, { useState } from "react";
import { PageHead, Kpi, Panel, Badge, Bar, StatusDot } from "@/components/ui";
import { Icon } from "@/components/icons";
import { LinesChart, BarsChart } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { WORKFORCE, FTE_SERIES, SHIFT_PLAN, SKILLS, STAFFING_ALERTS } from "@/lib/datasets";
import { pct, num } from "@/lib/format";

const TABS = ["Headcount & Gap", "Shifts", "Overtime & Productivity", "Skills & Risk"];

export default function Workforce() {
  const p = usePlatform();
  const [tab, setTab] = useState(0);
  const totalGap = WORKFORCE.reduce((s, w) => s + w.gap, 0);
  return (
    <>
      <PageHead story={`Headcount nets out fine, but it is in the wrong places: Kestrel Park is short while Cedar Forge burns overtime.`} title="Workforce Planning & Labor Optimization"
        desc="Align labor with the production plan — headcount, shifts, overtime, utilization, productivity, skills coverage and workforce risk across the network."
        actions={<button className="btn primary" onClick={() => p.askCopilot("Summarize the workforce constraints.")}><Icon name="sparkles" size={14} /> Labor briefing</button>} />

      <div className="grid g-5 fade-up d1">
        <Kpi label="Labor utilization" value="86%" delta={2} deltaText="network average" icon="gauge" />
        <Kpi label="Overtime" value="10.4%" delta={6.4} deltaText="of labor cost" icon="clock" invert />
        <Kpi label="Staffing balance" value={`${totalGap >= 0 ? "+" : ""}${totalGap}`} delta={0} deltaText="FTE vs required" icon="users" />
        <Kpi label="Productivity" value="1.02x" delta={2} deltaText="units / labor-hour" icon="trending" />
        <Kpi label="Workforce risk" value="High @ 2 sites" delta={0} deltaText="Kestrel · Cedar Forge" icon="alert" invert />
      </div>

      <div className="flex gap-s wrap mt-m" style={{ marginBottom: 4 }}>
        {TABS.map((t, i) => <button key={t} className={`chip ${tab === i ? "active" : ""}`} onClick={() => setTab(i)}>{t}</button>)}
      </div>

      {tab === 0 && (
        <div className="grid g-3" style={{ marginTop: 12 }}>
          <Panel href="/insight/workforce-fte" className="span-2" title="Required vs available FTE" sub="Network labor demand vs supply over the horizon" icon="users">
            <LinesChart data={FTE_SERIES.slice(18)} height={280} refX={FTE_SERIES.find((x) => x.isForecast)?.label} series={[
              { key: "required", color: "#6d74ff", name: "Required FTE" },
              { key: "available", color: "#3ecf8e", name: "Available FTE" },
            ]} />
          </Panel>
          <Panel title="Staffing alerts" sub="Shortages & risk signals" icon="alert">
            {STAFFING_ALERTS.map((a, i) => (
              <div className="row" key={i}>
                <div className="feed-ic" style={{ background: a.severity === "high" ? "#f56d7222" : a.severity === "med" ? "#f3b54e22" : "#5aa9f722", color: a.severity === "high" ? "#f56d72" : a.severity === "med" ? "#f3b54e" : "#5aa9f7" }}><Icon name="users" size={15} /></div>
                <div className="body"><div className="t" style={{ fontSize: 12.5 }}>{a.plant}</div><div className="s">{a.msg}</div></div>
              </div>
            ))}
          </Panel>
        </div>
      )}

      {tab === 0 && (
        <Panel title="Headcount by plant" sub="Required vs scheduled FTE and staffing gap" icon="users" className="mt-m">
          <div className="scroll-x">
            <table className="tbl">
              <thead><tr><th>Plant</th><th className="num">Required</th><th className="num">Scheduled</th><th className="num">Gap</th><th className="num">Utilization</th><th className="num">Overtime</th><th className="num">Shifts</th></tr></thead>
              <tbody>
                {WORKFORCE.map((w) => (
                  <tr key={w.id}>
                    <td className="strong">{w.name}</td>
                    <td className="num">{num(w.requiredFte)}</td>
                    <td className="num">{num(w.scheduledFte)}</td>
                    <td className="num"><Badge tone={w.gap < 0 ? "bad" : "good"}>{w.gap >= 0 ? "+" : ""}{w.gap}</Badge></td>
                    <td className="num">{pct(w.utilization)}</td>
                    <td className="num" style={{ color: w.otPct > 0.14 ? "var(--bad)" : "var(--t-mid)" }}>{pct(w.otPct)}</td>
                    <td className="num">{w.shifts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 1 && (
        <Panel title="Shift plan" sub="Crew allocation by shift · weekend coverage" icon="clock" className="mt-m">
          <BarsChart data={SHIFT_PLAN.map((s) => ({ label: s.plant, shift1: s.shift1, shift2: s.shift2, shift3: s.shift3 }))} height={300} stacked bars={[
            { key: "shift1", color: "#6d74ff", name: "Shift 1" },
            { key: "shift2", color: "#46b6e6", name: "Shift 2" },
            { key: "shift3", color: "#f3b54e", name: "Shift 3" },
          ]} />
          <div className="flex wrap gap-s mt-m">
            {SHIFT_PLAN.map((s) => <Badge key={s.id} tone={s.weekend ? "warn" : "neutral"}>{s.plant}: {s.shift3 > 0 ? "3 shifts" : "2 shifts"}{s.weekend ? " + weekend" : ""}</Badge>)}
          </div>
        </Panel>
      )}

      {tab === 2 && (
        <div className="grid g-2" style={{ marginTop: 12 }}>
          <Panel href="/insight/workforce-fte" title="Overtime by plant" sub="% of labor cost · 14% policy ceiling" icon="clock">
            <BarsChart data={WORKFORCE.map((w) => ({ label: w.name, ot: +(w.otPct * 100).toFixed(1) }))} height={280} bars={[{ key: "ot", color: "#f3b54e", name: "Overtime %" }]} />
          </Panel>
          <Panel title="Productivity index" sub="Units per labor-hour vs standard (1.00)" icon="trending">
            <BarsChart data={WORKFORCE.map((w) => ({ label: w.name, prod: w.productivity }))} height={280} bars={[{ key: "prod", color: "#3ecf8e", name: "Productivity" }]} />
          </Panel>
        </div>
      )}

      {tab === 3 && (
        <div className="grid g-2" style={{ marginTop: 12 }}>
          <Panel title="Skills coverage" sub="Critical skills vs demand · gap = open positions" icon="shield">
            {SKILLS.map((s) => (
              <div key={s.skill} style={{ marginBottom: 11 }}>
                <div className="flex between center" style={{ fontSize: 12, marginBottom: 4 }}>
                  <span>{s.skill} <span className="faint">· {s.demand} demand</span></span><b>{pct(s.coverage)}</b>
                </div>
                <Bar value={s.coverage * 100} tone={s.coverage > 0.85 ? "good" : s.coverage > 0.7 ? "warn" : "bad"} />
              </div>
            ))}
          </Panel>
          <Panel title="Workforce risk score" sub="Composite: attrition · absenteeism · OT · skills · gap" icon="alert">
            {WORKFORCE.slice().sort((a, b) => b.riskScore - a.riskScore).map((w) => (
              <div className="row" key={w.id}>
                <div className="body">
                  <div className="t" style={{ fontSize: 12.5 }}><StatusDot status={w.riskScore > 55 ? "risk" : w.riskScore > 38 ? "watch" : "healthy"} /> {w.name}</div>
                  <div className="s">Attrition {pct(w.attrition)} · Absence {pct(w.absenteeism)} · Skills {pct(w.skillsCoverage)}</div>
                </div>
                <div style={{ width: 120 }}><Bar value={w.riskScore} tone={w.riskScore > 55 ? "bad" : w.riskScore > 38 ? "warn" : "good"} /></div>
                <b className="mono" style={{ width: 28, textAlign: "right" }}>{w.riskScore}</b>
              </div>
            ))}
          </Panel>
        </div>
      )}
    </>
  );
}
