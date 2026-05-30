"use client";
import React from "react";
import Link from "next/link";
import { Icon } from "./icons";
import { Badge } from "./ui";
import type { Insight } from "@/lib/insights";

const KIND: Record<string, { ic: string; tone: "good" | "warn" | "bad" | "info"; color: string }> = {
  action: { ic: "bolt", tone: "info", color: "#5aa9f7" },
  risk: { ic: "alert", tone: "bad", color: "#f56d72" },
  opportunity: { ic: "target", tone: "good", color: "#3ecf8e" },
  forecast: { ic: "sparkles", tone: "info", color: "#6d74ff" },
  workforce: { ic: "users", tone: "warn", color: "#f3b54e" },
  financial: { ic: "dollar", tone: "warn", color: "#f3b54e" },
};

export function InsightFeed({ items, compact }: { items: Insight[]; compact?: boolean }) {
  return (
    <div className="grid" style={{ gap: 10 }}>
      {items.map((it) => {
        const k = KIND[it.kind] ?? KIND.action;
        return (
          <Link href={it.href} key={it.id} className="feed-item">
            <div className="feed-ic" style={{ background: `${k.color}22`, color: k.color }}>
              <Icon name={k.ic} size={16} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="flex between center gap-s">
                <div style={{ fontWeight: 600, fontSize: 13, color: "var(--t-hi)" }}>{it.title}</div>
                <Badge tone={k.tone}>{it.confidence}% conf</Badge>
              </div>
              {!compact && <div className="panel-sub" style={{ marginTop: 4 }}>{it.detail}</div>}
              <div className="flex between center" style={{ marginTop: 6 }}>
                <span className="badge neutral">{it.module}</span>
                <span style={{ fontSize: 11.5, color: k.color, fontWeight: 600 }}>{it.impact}</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
