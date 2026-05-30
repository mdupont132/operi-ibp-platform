import React from "react";
import Link from "next/link";
import { Icon } from "./icons";

export function PageHead({ title, story, desc, actions }: { title: string; story?: string; desc?: string; actions?: React.ReactNode }) {
  return (
    <div className="page-head fade-up">
      <div className="page-head-main">
        <div className="page-title">{title}</div>
        {story && <div className="page-story">{story}</div>}
        {desc && <div className="page-desc">{desc}</div>}
      </div>
      {actions && <div className="page-head-actions">{actions}</div>}
    </div>
  );
}

export function Delta({ value, suffix = "%", invert = false }: { value: number; suffix?: string; invert?: boolean }) {
  const good = invert ? value < 0 : value > 0;
  const dir = value === 0 ? "flat" : good ? "up" : "down";
  return (
    <span className={`delta ${dir}`}>
      {value !== 0 && <Icon name={value > 0 ? "up" : "down"} size={12} />}
      {value > 0 ? "+" : ""}{value}{suffix}
    </span>
  );
}

export function Kpi({ label, value, delta, deltaText, icon = "bolt", invert = false, foot }: {
  label: string; value: React.ReactNode; delta?: number; deltaText?: string; icon?: string; invert?: boolean; foot?: string;
}) {
  return (
    <div className="kpi">
      <div className="flex between center">
        <div className="kpi-label">{label}</div>
        <div className="kpi-ico"><Icon name={icon} size={16} /></div>
      </div>
      <div className="kpi-val">{value}</div>
      <div className="kpi-foot">
        {delta !== undefined && <Delta value={delta} invert={invert} />}
        <span>{deltaText ?? foot}</span>
      </div>
    </div>
  );
}

export function Panel({ title, sub, right, children, className = "", icon, href }: {
  title?: string; sub?: string; right?: React.ReactNode; children: React.ReactNode; className?: string; icon?: string; href?: string;
}) {
  return (
    <div className={`panel ${href ? "drillable" : ""} ${className}`}>
      {(title || right || href) && (
        <div className="panel-head">
          {icon && <div className="kpi-ico" style={{ position: "static", width: 30, height: 30 }}><Icon name={icon} size={15} /></div>}
          <div style={{ minWidth: 0 }}>
            {title && (href
              ? <Link href={href} className="panel-title panel-title-link">{title} <span className="drill-arrow">›</span></Link>
              : <div className="panel-title">{title}</div>)}
            {sub && <div className="panel-sub">{sub}</div>}
          </div>
          {(right || href) && (
            <div className="panel-head-right">
              {right}
              {href && <Link href={href} className="btn ghost sm drill-btn">Drill in <span className="drill-arrow">→</span></Link>}
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "good" | "warn" | "bad" | "info" | "neutral"; children: React.ReactNode }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

export function Bar({ value, max = 100, tone }: { value: number; max?: number; tone?: "good" | "warn" | "bad" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return <div className={`bar ${tone ?? ""}`}><i style={{ width: `${pct}%` }} /></div>;
}

export function sevTone(sev: string): "good" | "warn" | "bad" | "info" {
  if (sev === "high") return "bad";
  if (sev === "med" || sev === "watch") return "warn";
  if (sev === "low") return "info";
  return "good";
}

export function StatusDot({ status }: { status: string }) {
  const c = status === "risk" ? "var(--bad)" : status === "watch" ? "var(--warn)" : "var(--good)";
  return <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: c }} />;
}
