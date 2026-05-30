"use client";
import React, { useEffect, useRef, useState } from "react";
import { PageHead, Panel, Badge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { askOperi, SUGGESTED_QUESTIONS, RECOMMENDED_ACTIONS } from "@/lib/insights";
import { InsightFeed } from "@/components/InsightFeed";

type Msg = { who: "ai" | "me"; text: string };

const CAPS = [
  { ic: "alert", t: "Risk triage", d: "Rank exceptions by value-at-risk and recommend mitigations." },
  { ic: "sparkles", t: "Forecast explainability", d: "Explain model choice, drivers and confidence in plain language." },
  { ic: "dollar", t: "Financial bridges", d: "Walk the gap-to-target and propose closure levers." },
  { ic: "branch", t: "What-if scenarios", d: "Translate a question into a computed, compared scenario." },
  { ic: "users", t: "Workforce insight", d: "Surface staffing gaps, OT risk and shift recommendations." },
  { ic: "factory", t: "Capacity resolution", d: "Locate overloads and propose rebalancing across the network." },
];

export default function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { who: "ai", text: "Hi Megan — I'm Operi, your connected-planning copilot. I read the live plan across demand, supply, finance, workforce, procurement, capital and risk, and I can explain, summarize, recommend and simulate. What would you like to look at?" },
  ]);
  const [input, setInput] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const send = (q: string) => {
    if (!q.trim()) return;
    setMsgs((m) => [...m, { who: "me", text: q }, { who: "ai", text: askOperi(q) }]);
    setInput("");
  };
  useEffect(() => { ref.current?.scrollTo({ top: 1e9, behavior: "smooth" }); }, [msgs]);

  return (
    <>
      <PageHead story={`Ask Operi anything about the connected plan. It pulls the live numbers and explains the why in plain language.`} title="Ask Operi" desc="An intelligent planning copilot connected to every module — ask in natural language and get explained, data-grounded answers, recommendations and simulations." />

      <div className="grid g-3">
        <Panel className="span-2" title="Conversation" sub="Connected planning copilot" icon="message"
          right={<Badge tone="info"><span className="live-dot" /> Live plan context</Badge>}>
          <div ref={ref} style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: 460, overflowY: "auto", paddingRight: 6 }}>
            {msgs.map((m, i) => <div key={i} className={`bubble ${m.who}`} style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>)}
          </div>
          <div className="suggest" style={{ marginTop: 14 }}>
            {SUGGESTED_QUESTIONS.map((q) => <button key={q} className="chip" onClick={() => send(q)}>{q}</button>)}
          </div>
          <div className="flex gap-s mt-m">
            <input className="input" style={{ flex: 1 }} placeholder="Ask about risks, forecast, margin, capacity, workforce, scenarios…"
              value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(input)} />
            <button className="btn primary" onClick={() => send(input)}><Icon name="send" size={15} /> Send</button>
          </div>
        </Panel>

        <div className="grid" style={{ gap: 16, alignContent: "start" }}>
          <Panel title="What I can do" sub="Copilot capabilities" icon="sparkles">
            {CAPS.map((c) => (
              <div className="row" key={c.t}>
                <div className="lead"><Icon name={c.ic} size={15} /></div>
                <div className="body"><div className="t" style={{ fontSize: 12.5 }}>{c.t}</div><div className="s">{c.d}</div></div>
              </div>
            ))}
          </Panel>
        </div>
      </div>

      <Panel title="Proactive recommendations" sub="What Operi is surfacing right now" icon="bolt" className="mt-m">
        <InsightFeed items={RECOMMENDED_ACTIONS} />
      </Panel>
    </>
  );
}
