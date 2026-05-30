"use client";
import React, { createContext, useContext, useState, useCallback } from "react";

type Ctx = {
  family: string; setFamily: (v: string) => void;
  plant: string; setPlant: (v: string) => void;
  horizon: string; setHorizon: (v: string) => void;
  scenario: string; setScenario: (v: string) => void;
  copilotOpen: boolean; setCopilotOpen: (v: boolean) => void;
  pendingQuestion: string | null; askCopilot: (q: string) => void; clearPending: () => void;
};

const PlatformCtx = createContext<Ctx | null>(null);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [family, setFamily] = useState("All");
  const [plant, setPlant] = useState("All");
  const [horizon, setHorizon] = useState("12 months");
  const [scenario, setScenario] = useState("Plan of Record");
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [pendingQuestion, setPending] = useState<string | null>(null);

  const askCopilot = useCallback((q: string) => { setPending(q); setCopilotOpen(true); }, []);
  const clearPending = useCallback(() => setPending(null), []);

  return (
    <PlatformCtx.Provider value={{ family, setFamily, plant, setPlant, horizon, setHorizon, scenario, setScenario, copilotOpen, setCopilotOpen, pendingQuestion, askCopilot, clearPending }}>
      {children}
    </PlatformCtx.Provider>
  );
}

export function usePlatform() {
  const c = useContext(PlatformCtx);
  if (!c) throw new Error("usePlatform must be used within PlatformProvider");
  return c;
}
