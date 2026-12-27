# Wealth Meridian — Product Requirements Document (PRD)

**Live URL:** https://wealth-meridian-copilot.vercel.app  
**Repository:** `SahniManish1985/wealth-meridian`  
**Version:** v1.0 (December 2026)  
**Target Market:** Republic of Ireland — Retail Investors

---

## 1. Product Vision
Wealth Meridian is an AI-powered Irish Tax & Wealth Co-Pilot designed to help retail investors model post-tax wealth outcomes, plan monthly surplus cashflow, and track investment theses transparently without exposing live brokerage balances or personal screenshots.

---

## 2. Shipped Features (v1.0)

### A. Tax & FIRE Simulator
- Models long-term compounding across Irish tax regimes using verified rates:
  - **Standard CGT:** 31% (with €1,270 annual exemption)
  - **ETF Exit Tax (Deemed Disposal):** 38% (2026), stepping down to 35% (effective 1 Jan 2027)
  - **DIRT (Savings Interest):** 33%
- Decoupled **3.0% savings/DIRT rate** for realistic comparison.
- Distinct output breakdown: **Total Contributed**, **Pre-Tax Value**, **Tax Paid**, and **Net In-Hand**.
- Beginner-friendly `?` tooltips explaining *Deemed Disposal, FIFO, Exit Tax,* and *DIRT*.

### B. Cashflow & Surplus Forecaster
- Editable category percentage allocations for monthly income/expenses.
- One-click **"Simulate Surplus"** bridge that feeds monthly surplus directly into the FIRE Simulator.

### C. Thesis & Activity Log
- Displays portfolio **allocation snapshot in percentages (%) only** (no live balances).
- Filterable by asset class (`All`, `Stocks`, `Gold`, `Crypto`) and searchable by ticker/keyword.
- Structured thesis cards containing: **Buy Price, Avg Price, Target Exit Price, Thesis, Key Risk, Tag, and Date**.
- Static disclaimer banner clarifying all notes are purely educational.

---

## 3. Architecture & Deployment
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide Icons.
- **Data Layer (Activity Log):** Local static JSON (`src/data/activityLog.json`). Zero backend, zero database cost, zero AI token consumption for updates.
- **Hosting & CI/CD:** GitHub (`SahniManish1985/wealth-meridian`) connected directly to Vercel (`wealth-meridian-copilot.vercel.app`). Every commit to `main` triggers an automatic production build and deploy.

---

## 4. Roadmap (v1.1 & v2.0)

### v1.1 — Visual Graphs & Data Insights
- **Allocation Breakdown Chart:** Interactive donut/bar chart driven directly from `activityLog.json` percentages.
- **Entry vs. Target Exit Visuals:** Visual range bar/chart per ticker showing Buy Price, Avg Price, and Target Exit Price.
- **Category & Activity Timeline Graph:** Timeline view of thesis additions/actions (`Accumulate`, `Hold`, `Trim`, `Watch`).
- **One-Click Share Card:** Copy clean summary cards for WhatsApp community discussions.

### v2.0 — Medini Jyotish (Mundane / Macro Cycle Lens)
- Dedicated **Medini Jyotish** module/tab for macro-cycle and geopolitical market research (clearly separated from core Irish tax math).
- **Planetary Transit & Cycle Timeline:** Key mundane astrology windows (e.g., Saturn, Jupiter, Rahu/Ketu ingresses, eclipses, major conjunctions) mapped alongside asset-class themes (equities, gold, commodities, crypto).
- **Historical & Thesis Correlation Notes:** Static JSON-driven log linking Medini Jyotish observations to macro themes, risk windows, and personal market journal entries.
- **Clear Framing:** Tagged strictly as an *alternative research & cycle-observation framework*, not deterministic financial advice.

---

## 5. Non-Goals & Guardrails
- No live brokerage API connections or real-money balance storage.
- No personalized financial, tax, or investment advice.
