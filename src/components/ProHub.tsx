import { useState } from 'react';
import DcaSimulator from './DcaSimulator';

type ToolId =
  | 'dca-simulator'
  | 'risk-metric'
  | 'conviction-dials'
  | 'medini-cycles'
  | 'fair-value';

interface ProTool {
  id: ToolId;
  category: string;
  title: string;
  subtitle: string;
  live: boolean;
}

const PRO_TOOLS: ProTool[] = [
  {
    id: 'dca-simulator',
    category: 'Accumulation',
    title: 'DCA Simulator',
    subtitle: 'Risk-weighted weekly accumulation backtest',
    live: true,
  },
  {
    id: 'risk-metric',
    category: 'Valuation & Risk',
    title: 'Risk Metric Bands',
    subtitle: '0–1 normalized valuation heat zones',
    live: false,
  },
  {
    id: 'fair-value',
    category: 'Valuation & Risk',
    title: 'Logarithmic Regression',
    subtitle: 'Long-term fair value trend bands',
    live: false,
  },
  {
    id: 'conviction-dials',
    category: 'Decision Engine',
    title: '3-Dial Conviction Lab',
    subtitle: 'Fundamentals + Technicals + Macro weighting',
    live: false,
  },
  {
    id: 'medini-cycles',
    category: 'Macro & Cycles',
    title: 'Medini Jyotish Cycles',
    subtitle: 'Planetary transit windows vs. asset regimes',
    live: false,
  },
];

export default function ProHub() {
  const [activeId, setActiveId] = useState<ToolId>('dca-simulator');
  const activeTool = PRO_TOOLS.find((t) => t.id === activeId) ?? PRO_TOOLS[0];

  return (
    <div className="min-h-[600px] rounded-2xl border border-slate-800 bg-[#060911] p-4 text-slate-100 shadow-2xl sm:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-400">
            Wealth Meridian Pro
          </span>
          <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
            Analytics & Cycle Tools
          </h2>
        </div>
        <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
          1 Live · {PRO_TOOLS.length - 1} Coming Soon
        </span>
      </div>

      {/* Sidebar + Main Chart Canvas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Tool Selector (Left sidebar on desktop, horizontal scroll on mobile) */}
        <aside className="flex gap-2 overflow-x-auto pb-2 lg:col-span-3 lg:flex-col lg:overflow-visible lg:pb-0">
          {PRO_TOOLS.map((tool) => {
            const isActive = tool.id === activeId;
            return (
              <button
                key={tool.id}
                onClick={() => setActiveId(tool.id)}
                className={`min-w-[200px] rounded-xl border px-3.5 py-3 text-left transition lg:min-w-0 ${
                  isActive
                    ? 'border-blue-500/60 bg-blue-500/10 text-white shadow-[0_0_20px_rgba(37,99,235,0.12)]'
                    : 'border-slate-800/80 bg-[#0d1322] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {tool.category}
                  </span>
                  {tool.live ? (
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                      LIVE
                    </span>
                  ) : (
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                      SOON
                    </span>
                  )}
                </div>
                <div className="mt-1 text-sm font-semibold">{tool.title}</div>
                <div className="mt-0.5 text-xs text-slate-500">{tool.subtitle}</div>
              </button>
            );
          })}
        </aside>

        {/* Active Tool Panel */}
        <main className="lg:col-span-9">
          {activeTool.id === 'dca-simulator' ? (
            <DcaSimulator />
          ) : (
            <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-[#0b101b] p-8 text-center">
              <div className="mb-3 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                {activeTool.category}
              </div>
              <h3 className="text-xl font-bold text-white">{activeTool.title}</h3>
              <p className="mt-2 max-w-md text-sm text-slate-400">
                {activeTool.subtitle}. Currently in development for Wealth Meridian Pro subscribers.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
