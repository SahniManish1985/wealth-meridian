import { formatEur } from '@/lib/taxEngine';
import type { CategoryForecast } from '@/lib/cashflow';

interface ForecastChartProps {
  forecasts: CategoryForecast[];
}

export default function ForecastChart({ forecasts }: ForecastChartProps) {
  const max = Math.max(...forecasts.map((f) => Math.max(f.current, f.forecast)), 1);

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-500" /> Current spend
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" /> Forecast (smoothed + 3%)
        </span>
      </div>
      {forecasts.map((f) => (
        <div key={f.category} className="flex items-center gap-3">
          <span className="w-40 shrink-0 truncate text-xs font-medium text-slate-300 sm:w-48">
            {f.category}
          </span>
          <div className="flex-1 space-y-1.5">
            <div className="h-4 w-full overflow-hidden rounded-md bg-slate-800/80">
              <div
                className="flex h-full items-center justify-end rounded-md bg-slate-500 pr-2 transition-all duration-500"
                style={{ width: `${(f.current / max) * 100}%` }}
              >
                <span className="text-[10px] font-medium tabular-nums text-white">
                  {formatEur(f.current)}
                </span>
              </div>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-md bg-slate-800/80">
              <div
                className="flex h-full items-center justify-end rounded-md bg-blue-500 pr-2 transition-all duration-500"
                style={{ width: `${(f.forecast / max) * 100}%` }}
              >
                <span className="text-[10px] font-medium tabular-nums text-white">
                  {formatEur(f.forecast)}
                </span>
              </div>
            </div>
          </div>
          <span
            className={`w-16 shrink-0 text-right text-[11px] font-semibold tabular-nums ${
              f.forecast > f.current
                ? 'text-rose-400'
                : f.forecast < f.current
                ? 'text-emerald-400'
                : 'text-slate-400'
            }`}
          >
            {f.forecast > f.current ? '+' : ''}
            {formatEur(f.forecast - f.current)}
          </span>
        </div>
      ))}
    </div>
  );
}
