import { useState, useMemo } from 'react';
import data from '../data/activityLog.json';

type Category = 'All' | 'Stocks' | 'Gold' | 'Crypto';

const TAG_STYLES: Record<string, string> = {
  Accumulate: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Hold: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Trim: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Watch: 'bg-slate-800 text-slate-300 border-slate-700',
};

export default function ActivityLog() {
  const [category, setCategory] = useState<Category>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.entries.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchQuery =
        !q ||
        item.ticker.toLowerCase().includes(q) ||
        item.thesis.toLowerCase().includes(q) ||
        item.risk.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [category, search]);

  return (
    <div className="space-y-6 text-slate-100">
      {/* Disclaimer Banner */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1322] px-4 py-3 text-sm text-slate-400">
        Personal investing notes shared purely for educational discussion — not financial, tax, or
        investment advice. All prices and targets reflect personal notes, not guaranteed returns.
      </div>

      {/* Allocation Snapshot (Percentages only) */}
      {data.showSnapshot && (
        <div className="rounded-2xl border border-slate-800 bg-[#0b101b] p-5 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Portfolio Allocation Snapshot</h3>
            <span className="text-xs text-slate-400">Last updated: {data.lastUpdated}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.allocation.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-800/80 bg-[#0d1322] px-3 py-2.5 text-center"
              >
                <div className="text-xs text-slate-400">{item.label}</div>
                <div className="mt-0.5 text-lg font-bold text-blue-400">{item.percent}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['All', 'Stocks', 'Gold', 'Crypto'] as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? 'border-blue-500 bg-blue-500/15 text-white'
                  : 'border-slate-700 bg-[#0d1322] text-slate-400 hover:border-slate-500 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ticker or keyword..."
          className="w-full rounded-xl border border-slate-700 bg-[#0d1322] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none sm:w-64"
        />
      </div>

      {/* Entry Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0b101b] p-8 text-center text-sm text-slate-400">
            No matching entries found.
          </div>
        ) : (
          filtered.map((item, idx) => (
            <div
              key={`${item.ticker}-${item.date}-${idx}`}
              className="rounded-2xl border border-slate-800 bg-[#0b101b] p-5 shadow-xl"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-bold text-white">
                    {item.ticker}
                  </span>
                  <span className="rounded-full border border-slate-700 bg-[#0d1322] px-2.5 py-0.5 text-xs font-medium text-slate-300">
                    {item.category}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      TAG_STYLES[item.tag] || TAG_STYLES.Watch
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>
                <span className="text-xs text-slate-500">{item.date}</span>
              </div>

              {/* Price Levels */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-800/80 bg-[#0d1322] p-3">
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-slate-400">Buy Price</div>
                  <div className="mt-0.5 text-sm font-semibold text-white">
                    {item.buyPrice || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-slate-400">Avg Price</div>
                  <div className="mt-0.5 text-sm font-semibold text-white">
                    {item.avgPrice || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-slate-400">Target Exit</div>
                  <div className="mt-0.5 text-sm font-semibold text-blue-400">
                    {item.targetExitPrice || '—'}
                  </div>
                </div>
              </div>

              {/* Thesis & Risk */}
              <div className="mt-3 space-y-2 text-sm">
                <p className="text-slate-300">
                  <span className="font-semibold text-white">Thesis: </span>
                  {item.thesis}
                </p>
                <p className="text-slate-400">
                  <span className="font-semibold text-slate-200">Key Risk: </span>
                  {item.risk}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
