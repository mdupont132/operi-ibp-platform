"use client";
import React, { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { usePlatform } from "@/lib/store";
import { askOperi, SUGGESTED_QUESTIONS } from "@/lib/insights";

type Msg = { who: "ai" | "me"; text: string };

export function CopilotProvider() {
  const p = usePlatform();
  const [msgs, setMsgs] = useState<Msg[]>([
    { who: "ai", text: "Hi Megan — I'm Operi, your connected-planning copilot. I can see the live plan across demand, supply, finance, workforce and risk. Ask me anything, or pick a prompt below." },
  ]);
  const [input, setInput] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);

  const send = (q: string) => {
    if (!q.trim()) return;
    const reply = askOperi(q);
    setMsgs((m) => [...m, { who: "me", text: q }, { who: "ai", text: reply }]);
    setInput("");
  };

  useEffect(() => {
    if (p.pendingQuestion) { send(p.pendingQuestion); p.clearPending(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.pendingQuestion]);

  useEffect(() => { bodyRef.current?.scrollTo({ top: 1e9, behavior: "smooth" }); }, [msgs]);

  return (
    <>
      {!p.copilotOpen && (
        <button className="copilot-fab" onClick={() => p.setCopilotOpen(true)} aria-label="Ask Operi">
          <Icon name="sparkles" size={24} />
        </button>
      )}
      <div className={`copilot-panel ${p.copilotOpen ? "open" : ""}`}>
        <div className="copilot-head">
          <div className="brand-logo" style={{ width: 30, height: 30 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Ask Operi</div>
            <div className="panel-sub" style={{ display: "flex", alignItems: "center", gap: 6 }}><span className="live-dot" /> Connected planning copilot</div>
          </div>
          <button className="btn ghost sm" onClick={() => p.setCopilotOpen(false)}><Icon name="x" size={15} /></button>
        </div>
        <div className="copilot-body" ref={bodyRef}>
          {msgs.map((m, i) => (
            <div key={i} className={`bubble ${m.who}`} style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
          ))}
          <div className="suggest" style={{ marginTop: 4 }}>
            {SUGGESTED_QUESTIONS.map((q) => (
              <button key={q} className="chip" onClick={() => send(q)}>{q}</button>
            ))}
          </div>
        </div>
        <div className="copilot-foot">
          <div className="flex gap-s">
            <input className="input" style={{ flex: 1 }} placeholder="Ask about risks, forecast, margin, capacity…"
              value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(input)} />
            <button className="btn primary" onClick={() => send(input)}><Icon name="send" size={15} /></button>
          </div>
        </div>
      </div>
    </>
  );
}
