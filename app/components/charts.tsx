"use client";
import React from "react";
import {
  ResponsiveContainer, AreaChart, Area, LineChart, Line, BarChart, Bar, ComposedChart,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ReferenceLine,
} from "recharts";

export const COLORS = ["#6d74ff", "#46b6e6", "#3ecf8e", "#f3b54e", "#e07a9b", "#7bc6b0", "#8b8fff", "#5aa9f7"];
const GRID = "rgba(140,150,220,0.10)";
const AXIS = { stroke: "rgba(140,150,220,0.18)", fontSize: 11 };
const tickStyle = { fill: "#717889", fontSize: 11 };

function Frame({ height = 260, children }: { height?: number; children: any }) {
  return <div style={{ width: "100%", height }}><ResponsiveContainer>{children}</ResponsiveContainer></div>;
}

export function TrendArea({ data, xKey = "label", series, height = 260, hideLegend }: {
  data: any[]; xKey?: string; series: { key: string; color: string; name: string }[]; height?: number; hideLegend?: boolean;
}) {
  return (
    <Frame height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.45} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey={xKey} tick={tickStyle} {...AXIS} interval="preserveStartEnd" minTickGap={24} />
        <YAxis tick={tickStyle} {...AXIS} width={48} />
        <Tooltip />
        {!hideLegend && <Legend />}
        {series.map((s) => (
          <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} fill={`url(#g-${s.key})`} dot={false} />
        ))}
      </AreaChart>
    </Frame>
  );
}

export function LinesChart({ data, xKey = "label", series, height = 260, refX }: {
  data: any[]; xKey?: string; series: { key: string; color: string; name: string; dash?: boolean }[]; height?: number; refX?: string;
}) {
  return (
    <Frame height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey={xKey} tick={tickStyle} {...AXIS} interval="preserveStartEnd" minTickGap={24} />
        <YAxis tick={tickStyle} {...AXIS} width={48} />
        <Tooltip />
        <Legend />
        {refX && <ReferenceLine x={refX} stroke="rgba(140,150,220,0.4)" strokeDasharray="4 4" label={{ value: "Plan →", fill: "#717889", fontSize: 10, position: "top" }} />}
        {series.map((s) => (
          <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.2} dot={false} strokeDasharray={s.dash ? "5 4" : undefined} connectNulls />
        ))}
      </LineChart>
    </Frame>
  );
}

export function ForecastChart({ data, methods, height = 320, refX }: {
  data: any[]; methods: { key: string; color: string; name: string }[]; height?: number; refX?: string;
}) {
  return (
    <Frame height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={tickStyle} {...AXIS} interval="preserveStartEnd" minTickGap={20} />
        <YAxis tick={tickStyle} {...AXIS} width={52} />
        <Tooltip />
        <Legend />
        {refX && <ReferenceLine x={refX} stroke="rgba(140,150,220,0.45)" strokeDasharray="4 4" label={{ value: "Forecast →", fill: "#a4aab9", fontSize: 10, position: "insideTopRight" }} />}
        <Area type="monotone" dataKey="ci_low" stackId="ci" stroke="none" fill="rgba(124,123,255,0.0)" legendType="none" connectNulls />
        <Area type="monotone" dataKey="ci_band" stackId="ci" stroke="none" fill="rgba(139,123,255,0.16)" name="Confidence band" connectNulls />
        <Line type="monotone" dataKey="actual" name="Actual" stroke="#eceef4" strokeWidth={2.4} dot={false} connectNulls />
        {methods.map((m) => (
          <Line key={m.key} type="monotone" dataKey={m.key} name={m.name} stroke={m.color} strokeWidth={2} dot={false} strokeDasharray="5 4" connectNulls />
        ))}
      </ComposedChart>
    </Frame>
  );
}

export function BarsChart({ data, xKey = "label", bars, height = 260, stacked, horizontal }: {
  data: any[]; xKey?: string; bars: { key: string; color: string; name: string }[]; height?: number; stacked?: boolean; horizontal?: boolean;
}) {
  return (
    <Frame height={height}>
      <BarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 8, right: 14, left: horizontal ? 12 : 0, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        {horizontal ? (
          <>
            <XAxis type="number" tick={tickStyle} {...AXIS} />
            <YAxis type="category" dataKey={xKey} tick={tickStyle} {...AXIS} width={120} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} tick={tickStyle} {...AXIS} interval="preserveStartEnd" minTickGap={16} />
            <YAxis tick={tickStyle} {...AXIS} width={48} />
          </>
        )}
        <Tooltip />
        {bars.length > 1 && <Legend />}
        {bars.map((b) => (
          <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color} stackId={stacked ? "s" : undefined} radius={stacked ? 0 : [5, 5, 0, 0]} maxBarSize={46} />
        ))}
      </BarChart>
    </Frame>
  );
}

export function Donut({ data, height = 260, inner = 58 }: { data: { name: string; value: number }[]; height?: number; inner?: number }) {
  return (
    <Frame height={height}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={inner} outerRadius={inner + 34} paddingAngle={2} stroke="none">
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </Frame>
  );
}

export function RadarX({ data, keys, height = 280 }: { data: any[]; keys: { key: string; color: string; name: string }[]; height?: number }) {
  return (
    <Frame height={height}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke={GRID} />
        <PolarAngleAxis dataKey="axis" tick={{ fill: "#a4aab9", fontSize: 11 }} />
        {keys.map((k) => (
          <Radar key={k.key} dataKey={k.key} name={k.name} stroke={k.color} fill={k.color} fillOpacity={0.18} strokeWidth={2} />
        ))}
        <Legend />
        <Tooltip />
      </RadarChart>
    </Frame>
  );
}

// Waterfall via stacked bars (transparent base + delta)
export function Waterfall({ data, height = 280 }: { data: { label: string; value: number; type?: string }[]; height?: number }) {
  let cum = 0;
  const rows = data.map((d) => {
    const isAnchor = d.type === "start" || d.type === "end";
    if (isAnchor) { const base = 0; const v = d.value; cum = d.value; return { ...d, base, bar: v, color: "#6d74ff" }; }
    const base = d.value >= 0 ? cum : cum + d.value;
    const bar = Math.abs(d.value);
    cum += d.value;
    return { ...d, base, bar, color: d.value >= 0 ? "#3ecf8e" : "#f56d72" };
  });
  return (
    <Frame height={height}>
      <BarChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "#717889", fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={56} />
        <YAxis tick={tickStyle} width={48} />
        <Tooltip formatter={(v: any, n: any) => (n === "bar" ? v : null)} />
        <Bar dataKey="base" stackId="w" fill="transparent" />
        <Bar dataKey="bar" stackId="w" radius={[4, 4, 0, 0]} maxBarSize={48}>
          {rows.map((r, i) => <Cell key={i} fill={r.color} />)}
        </Bar>
      </BarChart>
    </Frame>
  );
}

export function Spark({ data, dataKey = "v", color = "#6d74ff", height = 40 }: { data: any[]; dataKey?: string; color?: string; height?: number }) {
  return (
    <Frame height={height}>
      <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs><linearGradient id={`sp-${color}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.5} /><stop offset="100%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
        <Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={1.8} fill={`url(#sp-${color})`} dot={false} />
      </AreaChart>
    </Frame>
  );
}

export function ScatterRisk({ data, height = 280 }: { data: any[]; height?: number }) {
  // reuse BarChart-free scatter via simple composed; use Recharts Scatter
  return null as any;
}
