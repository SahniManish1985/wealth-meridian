import { useState, useMemo } from 'react';

type StartYear = 2018 | 2020 | 2022 | 2024;

interface Point {
  label: string;
  price: number;
  risk: number; // 0 (low risk / cheap) to 1 (high risk / overheated)
}

// Sample monthly price & risk curve (replace with real asset JSON or API later)
const SERIES_BY_YEAR: Record<StartYear, Point[]> = {
  2018: [
    { label: 'Jan 18', price: 100, risk: 0.55 },
    { label: 'Jul 18', price: 92, risk: 0.35 },
    { label: 'Jan 19', price: 78, risk: 0.22 },
    { label: 'Jul 19', price: 112, risk: 0.48 },
    { label: 'Jan 20', price: 120, risk: 0.52 },
    { label: 'Jul 20', price: 118, risk: 0.44 },
    { label: 'Jan 21', price: 165, risk: 0.78 },
    { label: 'Jul 21', price: 172, risk: 0.72 },
    { label: 'Jan 22', price: 158, risk: 0.61 },
    { label: 'Jul 22', price: 122, risk: 0.28 },
    { label: 'Jan 23', price: 138, risk: 0.31 },
    { label: 'Jul 23', price: 168, risk: 0.54 },
    { label: 'Jan 24', price: 192, risk: 0.66 },
    { label: 'Jul 24', price: 215, risk: 0.74 },
    { label: 'Jan 25', price: 248, risk: 0.81 },
    { label: 'Jul 25', price: 262, risk: 0.68 },
    { label: 'Jan 26', price: 295, risk: 0.71 },
    { label: 'Dec 26', price: 328, risk: 0.64 },
  ],
  2020: [
    { label: 'Jan 20', price: 120, risk: 0.52 },
    { label: 'Apr 20', price: 95, risk: 0.20 },
    { label: 'Jul 20', price: 118, risk: 0.44 },
    { label: 'Oct 20', price: 135, risk: 0.55 },
    { label: 'Jan 21', price: 165, risk: 0.78 },
    { label: 'Jul 21', price: 172, risk: 0.72 },
    { label: 'Jan 22', price: 158, risk: 0.61 },
    { label: 'Jul 22', price: 122, risk: 0.28 },
    { label: 'Jan 23', price: 138, risk: 0.31 },
    { label: 'Jul 23', price: 168, risk: 0.54 },
    { label: 'Jan 24', price: 192, risk: 0.66 },
    { label: 'Jul 24', price: 215, risk: 0.74 },
    { label: 'Jan 25', price: 248, risk: 0.81 },
    { label: 'Dec 26', price: 328, risk: 0.64 },
  ],
  2022: [
    { label: 'Jan 22', price: 158, risk: 0.61 },
    { label: 'Apr 22', price: 140, risk: 0.42 },
    { label: 'Jul 22', price: 122, risk: 0.28 },
    { label: 'Oct 22', price: 116, risk: 0.24 },
    { label: 'Jan 23', price: 138, risk: 0.31 },
    { label: 'Jul 23', price: 168, risk: 0.54 },
    { label: 'Jan 24', price: 192, risk: 0.66 },
    { label: 'Jul 24', price: 215, risk: 0.74 },
    { label: 'Jan 25', price: 248, risk: 0.81 },
    { label: 'Jul 25', price: 262, risk: 0.68 },
    { label: 'Jan 26', price: 295, risk: 0.71 },
    { label: 'Dec 26', price: 328, risk: 0.64 },
  ],
  2024: [
    { label: 'Jan 24', price: 192, risk: 0.66 },
    { label: 'Mar 24', price: 208, risk: 0.72 },
    { label: 'Jun 24', price: 215, risk: 0.74 },
    { label: 'Sep 24', price: 202, risk: 0.50 },
    { label: 'Dec 24', price: 238, risk: 0.79 },
    { label: 'Mar 25', price: 248, risk: 0.81 },
    { label: 'Jun 25', price: 236, risk: 0.58 },
    { label: 'Sep 25', price: 262, risk: 0.68 },
    { label: 'Dec 25', price: 288, risk: 0.73 },
    { label: 'Mar 26', price: 279, risk: 0.55 },
    { label: 'Jun 26', price: 304, risk: 0.69 },
    { label: 'Sep 26', price: 296, risk: 0.58 },
    { label: 'Dec 26', price: 328, risk: 0.64 },
  ],
};

const YEARS: StartYear[] = [2018, 2020, 2022, 2024];

export default function DcaSimulator() {
  const [weeklyBuy, setWeeklyBuy] = useState(25);
  const [startYear, setStartYear] = useState<StartYear>(2024);
  const [riskWeighted, setRiskWeighted] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const simulation = useMemo(() => {
    const raw = SERIES_BY_YEAR[startYear];
    const weeksPerStep = 4.33; // approx monthly spacing
    let totalInvested = 0;
    let totalUnits = 0;

    const points = raw.map((pt) => {
      // Risk-weighted multiplier: low risk (0.2) buys ~1.6x, high risk (0.8) buys ~0.4x
      const multiplier = riskWeighted ? Math.max(0.25, Math.min(2.0, 2.0 - pt.risk * 1.8)) : 1;
      const stepSpend = weeklyBuy * weeksPerStep * multiplier;
      totalInvested += stepSpend;
      totalUnits += stepSpend / pt.price;
      const portfolioValue = totalUnits * pt.price;

      return {
        ...pt,
        multiplier,
        invested: totalInvested,
        value: portfolioValue,
      };
    });

    const latest = points[points.length - 1];
    const profit = latest.value - latest.invested;
    const roiPct = latest.invested > 0 ? (profit / latest.invested) * 100 : 0;

    return { points, latest, profit, roiPct };
  }, [weeklyBuy, startYear, riskWeighted]);

  // SVG layout
  const W = 720;
  const H = 260;
  const PAD_X = 14;
  const PAD_Y = 20;

  const maxY = Math.max(
    ...simulation.points.map((p) => Math.max(p.value, p.invested)),
    100
  ) * 1.08;

  const getX = (i: number) =>
    PAD_X + (i / Math.max(1, simulation.points.length - 1)) * (W - PAD_X * 2);
  const getY = (val: number) => H - PAD_Y - (val / maxY) * (H - PAD_Y * 2);

  const valuePath = simulation.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.value).toFixed(1)}`)
    .join(' ');

  const investedPath = simulation.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.invested).toFixed(1)}`)
    .join(' ');

  const activePoint =
    hoverIdx !== null ? simulation.points[hoverIdx] : simulation.latest;

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0b101b] p-6 text-slate-100 shadow-xl">
      {/* Eyebrow & Title */}
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-500">
        Dollar-Cost Averaging Simulator
      </div>
      <h2 className="max-w-md text-2xl font-bold leading-tight text-white sm:text-3xl">
        Test an accumulation strategy before you commit to it.
      </h2>

      {/* Weekly Buy Slider */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-slate-400">Weekly buy</span>
          <span className="text-lg font-bold text-white">${weeklyBuy}</span>
        </div>
        <input
          type="range"
          min={10}
          max={500}
          step={5}
          value={weeklyBuy}
          onChange={(e) => setWeeklyBuy(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-blue-500"
        />
      </div>

      {/* Year Pills + Risk-Weighted Toggle */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {YEARS.map((yr) => (
            <button
              key={yr}
              onClick={() => {
                setStartYear(yr);
                setHoverIdx(null);
              }}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                startYear === yr
                  ? 'border-blue-500 bg-blue-500/15 text-white'
                  : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:border-slate-500 hover:text-slate-200'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setRiskWeighted((v) => !v)}
          className="flex items-center gap-2.5 text-sm text-slate-300"
        >
          <span
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
              riskWeighted ? 'bg-blue-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                riskWeighted ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
          <span>Risk-weighted</span>
        </button>
      </div>

      {/* Live Legend & Hover Readout */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4 text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-blue-500" />
            Portfolio value
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dotted border-slate-500" />
            Invested
          </span>
        </div>
        <div className="text-slate-300">
          <span className="text-slate-500">{activePoint.label}: </span>
          <span className="font-semibold text-blue-400">
            ${activePoint.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
          <span className="mx-1.5 text-slate-600">|</span>
          <span className="text-slate-400">
            Invested ${activePoint.invested.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
        </div>
      </div>

      {/* Interactive Chart */}
      <div className="mt-3 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-56 w-full select-none sm:h-64"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Dashed Invested Line */}
          <path
            d={investedPath}
            fill="none"
            stroke="#64748b"
            strokeWidth="2"
            strokeDasharray="5 5"
          />

          {/* Glowing Portfolio Value Line */}
          <path
            d={valuePath}
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow)"
          />

          {/* Hover Vertical Line & Dots */}
          {hoverIdx !== null && (
            <g>
              <line
                x1={getX(hoverIdx)}
                x2={getX(hoverIdx)}
                y1={PAD_Y}
                y2={H - PAD_Y}
                stroke="#334155"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={getX(hoverIdx)}
                cy={getY(simulation.points[hoverIdx].invested)}
                r="4"
                fill="#64748b"
              />
              <circle
                cx={getX(hoverIdx)}
                cy={getY(simulation.points[hoverIdx].value)}
                r="5"
                fill="#3b82f6"
                stroke="#fff"
                strokeWidth="1.5"
              />
            </g>
          )}

          {/* Invisible Hover Hit Zones */}
          {simulation.points.map((_, i) => {
            const x = getX(i);
            const colW = (W - PAD_X * 2) / Math.max(1, simulation.points.length - 1);
            return (
              <rect
                key={i}
                x={x - colW / 2}
                y={0}
                width={colW}
                height={H}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(i)}
                onTouchStart={() => setHoverIdx(i)}
              />
            );
          })}
        </svg>
      </div>

      {/* Bottom Summary Stats */}
      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-4 text-center sm:text-left">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-slate-500">Total Invested</div>
          <div className="mt-0.5 text-base font-bold text-slate-200">
            ${simulation.latest.invested.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-slate-500">Portfolio Value</div>
          <div className="mt-0.5 text-base font-bold text-blue-400">
            ${simulation.latest.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-slate-500">Net Return</div>
          <div
            className={`mt-0.5 text-base font-bold ${
              simulation.roiPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {simulation.roiPct >= 0 ? '+' : ''}
            {simulation.roiPct.toFixed(1)}%
          </div>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-slate-500">
        Illustrative backtest model for educational exploration only — not financial advice.
      </p>
    </div>
  );
}
