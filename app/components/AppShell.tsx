"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";
import { usePlatform } from "@/lib/store";
import { FAMILIES, PLANTS, COMPANY } from "@/lib/data";
import { PRESETS } from "@/lib/scenario";

export const NAV = [
  { href: "/control-tower", label: "Executive Control Tower", icon: "grid", num: "01" },
  { href: "/planning-workspace", label: "Monthly Planning Workspace", icon: "calendar", num: "02" },
  { href: "/financial", label: "Financial Planning", icon: "dollar", num: "03" },
  { href: "/demand", label: "Demand Planning", icon: "trending", num: "04" },
  { href: "/supply", label: "Supply Planning", icon: "factory", num: "05" },
  { href: "/inventory", label: "Inventory Planning", icon: "layers", num: "06" },
  { href: "/workforce", label: "Workforce Planning", icon: "users", num: "07" },
  { href: "/procurement", label: "Procurement & Supplier", icon: "truck", num: "08" },
  { href: "/capital", label: "Capital Planning", icon: "building", num: "09" },
  { href: "/forecasting", label: "AI Forecasting Studio", icon: "sparkles", num: "10" },
  { href: "/scenarios", label: "Scenario Planning", icon: "branch", num: "11" },
  { href: "/risk", label: "Risk & Exceptions", icon: "alert", num: "12" },
  { href: "/reporting", label: "Reporting & Analytics", icon: "chart", num: "13" },
  { href: "/assistant", label: "Ask Operi", icon: "message", num: "14" },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const path = usePathname();
  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <Link href="/control-tower" className="brand" onClick={onClose}>
        <img src="/operi-logo.png" alt="Operi" className="brand-logo-img" />
      </Link>
      <div className="brand-tag">Connected Planning Platform</div>
      <div className="nav-group-label">Modules</div>
      {NAV.map((n) => {
        const active = path === n.href || (path === "/" && n.href === "/control-tower");
        return (
          <Link key={n.href} href={n.href} className={`nav-item ${active ? "active" : ""}`} onClick={onClose}>
            <span className="nav-ico"><Icon name={n.icon} size={17} /></span>
            <span style={{ flex: 1 }}>{n.label}</span>
            <span className="nav-num">{n.num}</span>
          </Link>
        );
      })}
      <div className="sidebar-foot">
        <div className="sep" />
        <div className="demo-pill"><span className="dot" /> Demo environment · Sample data</div>
        <div className="demo-pill" style={{ marginTop: 6 }}><Icon name="box" size={13} /> {COMPANY.name}</div>
      </div>
    </aside>
  );
}

export function ContextBar() {
  const p = usePlatform();
  return (
    <div className="ctx-bar">
      <div className="ctx-field">
        <label>Scenario</label>
        <select className="select" value={p.scenario} onChange={(e) => p.setScenario(e.target.value)}>
          {PRESETS.map((s) => <option key={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className="ctx-field">
        <label>Plan version</label>
        <select className="select"><option>2026-M05 · Consensus</option><option>2026-M05 · Working</option><option>2026-M04 · Committed</option></select>
      </div>
      <div className="ctx-field">
        <label>Horizon</label>
        <select className="select" value={p.horizon} onChange={(e) => p.setHorizon(e.target.value)}>
          <option>12 months</option><option>6 months</option><option>18 months</option><option>24 months</option>
        </select>
      </div>
      <div className="ctx-field">
        <label>Product family</label>
        <select className="select" value={p.family} onChange={(e) => p.setFamily(e.target.value)}>
          <option>All</option>{FAMILIES.map((f) => <option key={f.id}>{f.name}</option>)}
        </select>
      </div>
      <div className="ctx-field">
        <label>Plant</label>
        <select className="select" value={p.plant} onChange={(e) => p.setPlant(e.target.value)}>
          <option>All</option>{PLANTS.map((pl) => <option key={pl.id}>{pl.name}</option>)}
        </select>
      </div>
      <div style={{ flex: 1 }} />
      <button className="btn ghost sm" onClick={() => { p.setFamily("All"); p.setPlant("All"); p.setHorizon("12 months"); p.setScenario("Plan of Record"); }}>
        <Icon name="refresh" size={13} /> Reset
      </button>
    </div>
  );
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const path = usePathname();
  const current = NAV.find((n) => n.href === path) ?? NAV[0];
  const p = usePlatform();
  return (
    <div className="topbar">
      <button className="btn ghost sm menu-btn" onClick={onMenu}><Icon name="grid" size={15} /></button>
      <div className="crumb">Operi / <b>{current.label}</b></div>
      <div className="topbar-spacer" />
      <span className="badge info"><span className="live-dot" /> Representative Concept · Sample Data</span>
      <button className="btn primary sm" onClick={() => p.setCopilotOpen(true)}><Icon name="sparkles" size={14} /> Ask Operi</button>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="shell">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="main">
        <Topbar onMenu={() => setOpen((v) => !v)} />
        <ContextBar />
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
