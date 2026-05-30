# Operi · Connected Planning Platform

An AI-native **Integrated Business Planning (IBP)** prototype for multi-plant manufacturing — built as a modern, executive-grade SaaS experience. The platform demonstrates how strategic, financial, demand, supply, inventory, workforce, procurement and capital planning, plus forecasting, scenario simulation, risk management and an AI copilot, live in one connected environment.

> **Representative Concept · Sample Data.** All companies, sites, products, suppliers, customers and financials are **completely fictional** (Helios Materials Group) and exist only for demonstration.

---

## ✨ What's inside

A full V1 with **14 connected modules** — every navigation item is real, interactive, and data-driven:

| # | Module | Highlights |
|---|--------|-----------|
| 01 | **Executive Control Tower** | KPI command strip, live network map of 8 sites, integrated health radar, recommended actions, forecast changes |
| 02 | **Monthly Planning Workspace** | Guided 5-step IBP cadence, readiness checklists, decision log, sign-off |
| 03 | **Financial Planning** | Driver P&L, margin bridge, gap-to-target, cash & working capital |
| 04 | **Demand Planning** | Consensus waterfall, live accuracy scorecard, segmentation, promotions |
| 05 | **Supply Planning** | Capacity load heatmap, supply–demand balance, exceptions, site utilization |
| 06 | **Inventory Planning** | Projected position, service-vs-inventory curve, E&O, working capital |
| 07 | **Workforce Planning** | Headcount/gap, shifts, overtime, productivity, skills coverage, risk scoring |
| 08 | **Procurement & Supplier** | Commodity index, supplier risk, PO pipeline, single-source exposure |
| 09 | **Capital Planning** | Portfolio NPV/IRR, allocation by category, project tracking |
| 10 | **AI Forecasting Studio** | 8 live forecasting models, confidence intervals, MAPE/RMSE/bias, model comparison, AI explanations |
| 11 | **Scenario Planning** | Interactive levers that recompute revenue, margin, capacity, inventory, labor, service, working capital & risk |
| 12 | **Risk & Exceptions** | Risk heatmap, ranked exception queue, value-at-risk, mitigations |
| 13 | **Reporting & Analytics** | Report packs, ad-hoc explorer, plan-vs-actual variance, KPI catalog |
| 14 | **Ask Operi** | Natural-language planning copilot (also a floating assistant on every page) |

### Real forecasting engine
The Forecasting Studio implements all eight methods in TypeScript and computes accuracy metrics live:
**Moving Average · Weighted Moving Average · Exponential Smoothing · Holt-Winters · ARIMA/SARIMA-style · Prophet-style · Regression · Ensemble** — with confidence intervals, MAPE, RMSE, bias and a forecast confidence score.

### Connected scenario engine
Move a lever (demand, price, commodity cost, capacity, overtime, lead-time, supplier disruption) and every outcome recalculates concurrently with transparent, explainable elasticities.

---

## 🛠 Tech stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Recharts** for interactive visualizations
- Custom **Operi design system** (dark enterprise theme, glassmorphism, purple→blue gradient, animations) — no UI framework dependency
- Deterministic, seeded fictional dataset (no backend required)
- Optimized for **Vercel** deployment

---

## 🚀 Run locally

```bash
cd operi-platform
npm install
npm run dev
```

Open **http://localhost:3000** — the app redirects to the Executive Control Tower.

Production build:

```bash
npm run build
npm start
```

---

## ▲ Deploy to Vercel

**Option A — Vercel dashboard (recommended)**

1. Push this folder to a GitHub repository (see below).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. If the repo root is the parent folder, set **Root Directory** to `operi-platform`. (If `operi-platform` is the repo root, leave it as `./`.)
4. Framework preset auto-detects **Next.js**. Build command `next build`, output handled automatically.
5. Click **Deploy**. No environment variables are required.

**Option B — Vercel CLI**

```bash
npm i -g vercel
cd operi-platform
vercel          # preview deployment
vercel --prod   # production deployment
```

---

## 🐙 Push to GitHub

```bash
cd operi-platform
git init
git add .
git commit -m "Operi Connected Planning Platform — V1"
git branch -M main
git remote add origin https://github.com/<your-org>/operi-connected-planning.git
git push -u origin main
```

`node_modules`, `.next` and local env files are already excluded via `.gitignore`.

---

## 📁 Project structure

```
operi-platform/
├─ app/
│  ├─ layout.tsx              # root layout · shell · copilot · provider
│  ├─ page.tsx                # redirect → /control-tower
│  ├─ globals.css             # Operi design system
│  ├─ components/             # AppShell, charts, ui, icons, Ask Operi, InsightFeed
│  ├─ lib/                    # data, datasets, forecasting, scenario, insights, store, format
│  └─ <14 module folders>/page.tsx
├─ next.config.mjs
├─ tsconfig.json
└─ package.json
```

- **`lib/data.ts`** — fictional master data + deterministic demand time-series
- **`lib/forecasting.ts`** — the 8-model forecasting engine + metrics
- **`lib/scenario.ts`** — the scenario simulation engine
- **`lib/datasets.ts`** — workforce, inventory, capital, financial, procurement, risk data
- **`lib/insights.ts`** — recommended actions and the Ask Operi response engine

---

## 📝 Notes

- All data is **fictional and generated deterministically** — no external services, no API keys, no database.
- Charts render on the client (Recharts `ResponsiveContainer`), so they appear in the browser rather than in server-rendered HTML — this is expected.
- This is a **demonstration prototype**, not production software. See `../BLUEPRINT.md` and `../ROADMAP.md` for the full architecture and phased build plan it was derived from.
