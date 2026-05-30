"use client";
import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHead, Kpi, Panel } from "@/components/ui";
import { Icon } from "@/components/icons";
import { usePlatform } from "@/lib/store";
import { DRILL } from "@/lib/drill";

export default function InsightDetail() {
  const params = useParams();
  const slug = String((params as any)?.slug ?? "");
  const p = usePlatform();
  const spec = DRILL[slug];

  if (!spec) {
    return (
      <Panel title="Insight not found" icon="alert">
        <div className="muted">No drill-down is configured for “{slug}”. <Link className="tag-grad" href="/control-tower">Return to the Control Tower</Link>.</div>
      </Panel>
    );
  }

  return (
    <>
      <div style={{ marginBottom: 14 }}>
        <Link href={spec.source.href} className="btn ghost sm">‹ Back to {spec.source.label}</Link>
      </div>

      <PageHead title={spec.title} story={spec.story}
        actions={<>
          <button className="btn" onClick={() => p.askCopilot(spec.ask)}><Icon name="sparkles" size={14} /> Ask Operi</button>
          <Link href={spec.source.href} className="btn primary"><Icon name="check" size={14} /> Back to module</Link>
        </>} />

      <div className="grid g-3 fade-up d1">
        {spec.drivers.map((d) => (
          <Kpi key={d.label} label={d.label} value={d.value} delta={d.delta} deltaText={d.note} icon={d.icon ?? "bolt"} invert={d.invert} />
        ))}
      </div>

      <div className="grid g-3 fade-up d2" style={{ marginTop: 16 }}>
        <Panel className="span-2" title={spec.chartTitle} sub={spec.chartSub} icon={spec.icon}>
          {spec.chart()}
        </Panel>
        <Panel title="AI narrative" sub="Why this matters" icon="sparkles">
          <div className="bubble ai" style={{ maxWidth: "100%" }}>{spec.narrative}</div>
          <button className="btn ghost sm" style={{ marginTop: 12 }} onClick={() => p.askCopilot(spec.ask)}>
            <Icon name="sparkles" size={13} /> Ask a follow-up
          </button>
        </Panel>
      </div>

      {spec.table && (
        <Panel title={spec.table.title} sub={spec.table.sub} icon="layers" className="mt-m">
          <div className="scroll-x">
            <table className="tbl">
              <thead><tr>{spec.table.head.map((h) => <th key={h.label} className={h.num ? "num" : ""}>{h.label}</th>)}</tr></thead>
              <tbody>
                {spec.table.rows.map((r, i) => (
                  <tr key={i}>{r.map((c, j) => <td key={j} className={spec.table!.head[j]?.num ? "num" : ""}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </>
  );
}
