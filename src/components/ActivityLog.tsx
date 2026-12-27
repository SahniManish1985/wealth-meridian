import { useState, useMemo } from 'react';
import data from '../data/activityLog.json';

type Category = 'All' | 'Stocks' | 'Gold' | 'Crypto';

const TAG_STYLES: Record<string, string> = {
  Accumulate: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Hold: 'bg-blue-50 text-blue-700 border-blue-200',
  Trim: 'bg-amber-50 text-amber-700 border-amber-200',
  Watch: 'bg-slate-100 text-slate-700 border-slate-200',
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
    <div className="space-y-6">
      {/* Disclaimer Banner */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        Personal investing notes shared purely for educational discussion — not financial, tax, or
        investment advice. All prices and targets reflect personal notes, not guaranteed returns.
      </div>

      {/* Allocation Snapshot (Percentages only) */}
      {data.showSnapshot && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Portfolio Allocation Snapshot</h3>
            <span className="text-xs text-slate-500">Last updated: {data.lastUpdated}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.allocation.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-center"
              >
                <div className="text-xs text-slate-500">{item.label}</div>
                <div className="mt-0.5 text-lg font-bold text-slate-900">{item.percent}</div>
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
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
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
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none sm:w-64"
        />
      </div>

      {/* Entry Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No matching entries found.
          </div>
        ) : (
          filtered.map((item, idx) => (
            <div
              key={`${item.ticker}-${item.date}-${idx}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                    {item.ticker}
                  </span>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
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
                <span className="text-xs text-slate-400">{item.date}</span>
              </div>

              {/* Price Levels */}
              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-slate-500">Buy Price</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    {item.buyPrice || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-slate-500">Avg Price</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    {item.avgPrice || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-slate-500">Target Exit</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    {item.targetExitPrice || '—'}
                  </div>
                </div>
              </div>

              {/* Thesis & Risk */}
              <div className="mt-3 space-y-2 text-sm">
                <p className="text-slate-700">
                  <span className="font-semibold text-slate-900">Thesis: </span>
                  {item.thesis}
                </p>
                <p className="text-slate-600">
                  <span className="font-semibold text-slate-800">Key Risk: </span>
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
