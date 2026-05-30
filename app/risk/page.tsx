"use client";
import React, { useState } from "react";
import { PageHead, Kpi, Panel, Badge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { BarsChart } from "@/components/charts";
import { usePlatform } from "@/lib/store";
import { EXCEPTIONS, RISK_HEATMAP, RISK_TYPES } from "@/lib/datasets";
import { usdCompact } from "@/lib/format";

function heatColor(v: number) {
  if (v >= 70) return "#f56d72";
  if (v >= 45) return "#f3b54e";
  if (v >= 25) return "#5aa9f7";
  return "#3ecf8e";
}

export default function Risk() {
  const p = usePlatform();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string | null>("EX-1042");
  const filtered = EXCEPTIONS.filter((e) => filter === "all" || e.severity === filter);
  const totalVar = EXCEPTIONS.reduce((s, e) => s + e.valueAtRisk, 0);
  const byType = RISK_TYPES.map((t) => ({ label: t, var: Math.round(EXCEPTIONS.filter((e) => e.type === t).reduce((s, e) => s + e.valueAtRisk, 0) / 1e6 * 10) / 10 }));

  return (
    <>
      <PageHead story={`Eight exceptions ranked by what is actually at stake: $13.9M concentrated in three high-severity items, each with a recommended fix.`} title="Risk & Exception Management"
        desc="Continuous monitoring of the connected plan — ranked, owned exceptions with root cause, value-at-risk and one-click mitigation across every module."
        actions={<button className="btn primary" onClick={() => p.askCopilot("What are the top risks this cycle?")}><Icon name="sparkles" size={14} /> Triage risks</button>} />

      <div className="grid g-4 fade-up d1">
        <Kpi label="Open exceptions" value={`${EXCEPTIONS.length}`} delta={0} deltaText="across all modules" icon="alert" invert />
        <Kpi label="High severity" value={`${EXCEPTIONS.filter((e) => e.severity === "high").length}`} delta={0} deltaText="need action now" icon="flame" invert />
        <Kpi label="Total value at risk" value={usdCompact(totalVar)} delta={0} deltaText="revenue + margin exposed" icon="shield" invert />
        <Kpi label="Mean time to resolve" value="4.2 days" delta={-12} deltaText="improving" icon="clock" invert />
      </div>

      <div className="grid g-3" style={{ marginTop: 16 }}>
        <Panel href="/insight/value-at-risk" className="span-2" title="Risk heatmap" sub="Severity by product family × risk type" icon="shield">
          <div className="scroll-x">
            <table className="tbl" style={{ minWidth: 640 }}>
              <thead><tr><th>Family</th>{RISK_TYPES.map((t) => <th key={t} className="num">{t}</th>)}</tr></thead>
              <tbody>
                {RISK_HEATMAP.map((r) => (
                  <tr key={r.family}>
                    <td className="strong">{r.family}</td>
                    {r.cells.map((c) => (
                      <td key={c.type} style={{ padding: 4 }}>
                        <div title={`${r.family} · ${c.type}: ${c.score}`} style={{ height: 28, borderRadius: 6, background: `${heatColor(c.score)}2e`, border: `1px solid ${heatColor(c.score)}`, color: heatColor(c.score), fontSize: 11, display: "grid", placeItems: "center", fontWeight: 600 }}>{c.score}</div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel href="/insight/value-at-risk" title="Value at risk by type" sub="$M exposure" icon="dollar">
          <BarsChart data={byType} height={300} horizontal bars={[{ key: "var", color: "#f56d72", name: "$M at risk" }]} />
        </Panel>
      </div>

      <Panel title="Exception queue" sub="Ranked by severity & value at risk — click to expand" icon="alert" className="mt-m"
        right={<div className="flex gap-s">
          {["all", "high", "med", "low"].map((f) => <button key={f} className={`chip ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f === "all" ? "All" : f}</button>)}
        </div>}>
        {filtered.map((e) => (
          <div key={e.id} className="feed-item" style={{ flexDirection: "column", alignItems: "stretch", marginBottom: 8, cursor: "pointer" }} onClick={() => setOpen(open === e.id ? null : e.id)}>
            <div className="flex between center gap-s">
              <div className="flex center gap-s" style={{ minWidth: 0 }}>
                <div className="feed-ic" style={{ background: e.severity === "high" ? "#f56d7222" : e.severity === "med" ? "#f3b54e22" : "#5aa9f722", color: e.severity === "high" ? "#f56d72" : e.severity === "med" ? "#f3b54e" : "#5aa9f7" }}><Icon name="alert" size={15} /></div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: "var(--t-hi)" }}>{e.title}</div>
                  <div className="s faint" style={{ fontSize: 11 }}>{e.id} · {e.type} · {e.module} · owner {e.owner}</div>
                </div>
              </div>
              <div className="flex center gap-s nowrap">
                <span style={{ color: "var(--bad)", fontWeight: 600, fontSize: 12 }}>{usdCompact(e.valueAtRisk)}</span>
                <Badge tone={e.severity === "high" ? "bad" : e.severity === "med" ? "warn" : "info"}>{e.severity}</Badge>
                <Badge tone="neutral">{e.status}</Badge>
              </div>
            </div>
            {open === e.id && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                <div className="panel-sub" style={{ marginBottom: 6 }}><b className="hi">Root cause · </b>{e.detail}</div>
                <div className="bubble ai" style={{ maxWidth: "100%" }}><b className="tag-grad">Recommended mitigation · </b>{e.rec}</div>
                <div className="flex gap-s mt-m">
                  <button className="btn primary sm"><Icon name="branch" size={13} /> Simulate mitigation</button>
                  <button className="btn sm">Assign owner</button>
                  <button className="btn sm">Mark resolved</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </Panel>
    </>
  );
}
