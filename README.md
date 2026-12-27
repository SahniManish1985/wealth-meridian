# Wealth Meridian — AI Irish Tax & Wealth Co-Pilot

A practical web app for retail investors in Ireland to model post-tax FIRE projections, forecast monthly investable surplus, and maintain a clean thesis & activity journal.

**Live App:** https://wealth-meridian-copilot.vercel.app

## Features
- **Tax & FIRE Simulator:** Compares long-term post-tax outcomes across Irish CGT (31%, €1,270 exemption), ETF Exit Tax (38% in 2026 / 35% from 1 Jan 2027), and DIRT (33%).
- **Cashflow & Surplus Forecaster:** Editable category allocations with a one-click bridge to simulate monthly surplus.
- **Thesis & Activity Log:** Percentage-only allocation snapshot, category filters, keyword search, and structured buy/avg/target exit thesis cards.

## Quick Content Update (No Code Needed)
To add or update trade theses and allocation percentages:
1. Edit `src/data/activityLog.json` directly on GitHub.
2. Commit changes to `main`.
3. Vercel automatically rebuilds and updates the live site in ~30–60 seconds.

## Tech Stack
- React + TypeScript + Vite
- Tailwind CSS + Lucide Icons
- Vercel (Auto-deploy from GitHub)

## Upcoming Roadmap
- Interactive allocation & price-target graphs
- **Medini Jyotish** macro-cycle & transit observation tab

*Disclaimer: Built purely for educational and informational discussion — not financial, tax, or investment advice.*
