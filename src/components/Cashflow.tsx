import { useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  SlidersHorizontal,
  FileSpreadsheet,
  UploadCloud,
  X,
  CheckCircle2,
  AlertTriangle,
  TrendingDown,
  Wallet,
  Target,
  ArrowRight,
  Info,
} from 'lucide-react';
import { formatEur } from '@/lib/taxEngine';
import {
  DEFAULT_INPUTS,
  DEFAULT_SPLIT,
  forecastFromCsv,
  forecastFromSliders,
  parseCsv,
  CATEGORIES,
  type CashflowInputs,
  type Category,
  type CategorySplit,
  type CsvParseResult,
  type ForecastResult,
} from '@/lib/cashflow';
import ForecastChart from './ForecastChart';

const SLIDERS: {
  key: keyof CashflowInputs;
  label: string;
  min: number;
  max: number;
  step: number;
}[] = [
  { key: 'monthlyIncome', label: 'Monthly Net Income', min: 1000, max: 15000, step: 100 },
  { key: 'fixedBills', label: 'Fixed Recurring Bills', min: 500, max: 8000, step: 50 },
  { key: 'variableSpend', label: 'Variable Monthly Spend', min: 200, max: 5000, step: 50 },
  { key: 'targetSavings', label: 'Target Monthly Savings', min: 200, max: 8000, step: 50 },
];

type Mode = 'sliders' | 'csv';

interface CashflowProps {
  onSimulateSurplus: (monthlySurplus: number) => void;
}

export default function Cashflow({ onSimulateSurplus }: CashflowProps) {
  const [mode, setMode] = useState<Mode>('sliders');
  const [inputs, setInputs] = useState<CashflowInputs>(DEFAULT_INPUTS);
  const [split, setSplit] = useState<CategorySplit>(DEFAULT_SPLIT);
  const [csv, setCsv] = useState<CsvParseResult | null>(null);
  const [csvIncome, setCsvIncome] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const result: ForecastResult = useMemo(() => {
    if (mode === 'csv' && csv) {
      const income = csvIncome ?? (Math.round(avg(csv.monthlyIncome)) || inputs.monthlyIncome);
      return forecastFromCsv(income, {
        fixed: csv.monthlyFixed,
        byCategory: csv.monthlyByCategory,
      });
    }
    return forecastFromSliders(inputs, split);
  }, [mode, csv, csvIncome, inputs, split]);

  const set = (patch: Partial<CashflowInputs>) => setInputs({ ...inputs, ...patch });

  const setSplitPct = (cat: Category, pct: number) => {
    const next = { ...split, [cat]: Math.max(pct, 0) / 100 };
    const others = CATEGORIES.filter((c) => c !== cat && c !== 'Housing/Bills');
    const othersSum = others.reduce((s, c) => s + next[c], 0);
    if (othersSum > 0) {
      const target = Math.max(1 - next['Housing/Bills'] - next[cat], 0);
      for (const c of others) next[c] = (next[c] / othersSum) * target;
    }
    setSplit(next);
  };

  const splitTotalPct =
    Math.round(CATEGORIES.reduce((s, c) => s + split[c], 0) * 1000) / 10;

  const handleFile = async (file: File) => {
    setError(null);
    if (!/\.csv$/i.test(file.name) && file.type !== 'text/csv') {
      setError('Please drop a .csv file exported from Revolut or your bank.');
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseCsv(text);
      if (parsed.transactions.length === 0) {
        setError('Could not find any transactions with Date, Description and Amount columns.');
        return;
      }
      setCsv(parsed);
      const avgIncome = Math.round(avg(parsed.monthlyIncome));
      setCsvIncome(avgIncome > 0 ? avgIncome : null);
    } catch {
      setError('That file could not be read as CSV text.');
    }
  };

  const clearCsv = () => {
    setCsv(null);
    setCsvIncome(null);
    setError(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const surplus = Math.max(result.investableSurplus, 0);
  const canSimulate = surplus > 100;

  return (
    <div className="flex flex-col gap-5 text-slate-100">
      {/* Privacy badge */}
      <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
        <p className="text-sm font-semibold text-emerald-300">
          100% Private — Your financial data never leaves your browser.
        </p>
      </div>

      {/* Mode switcher */}
      <div className="flex gap-2 rounded-xl border border-slate-800 bg-[#0b101b] p-1.5 shadow-xl">
        <ModeTab
          active={mode === 'sliders'}
          onClick={() => setMode('sliders')}
          icon={<SlidersHorizontal className="h-4 w-4" />}
          label="Quick Sliders"
        />
        <ModeTab
          active={mode === 'csv'}
          onClick={() => setMode('csv')}
          icon={<FileSpreadsheet className="h-4 w-4" />}
          label="Revolut / Bank CSV Drop"
        />
      </div>

      {/* Mode content */}
      {mode === 'sliders' ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0b101b] p-6 shadow-xl">
          <h3 className="font-display text-base font-semibold text-white">
            Your Monthly Figures
          </h3>
          <p className="mb-5 mt-0.5 text-xs text-slate-400">
            Nothing is stored or sent anywhere — figures live in this page only.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            {SLIDERS.map((s) => (
              <div key={s.key}>
                <div className="mb-2 flex items-baseline justify-between">
                  <label className="text-xs font-medium text-slate-300">{s.label}</label>
                  <span className="rounded-md border border-slate-700 bg-[#0d1322] px-2 py-0.5 text-xs font-semibold tabular-nums text-blue-400">
                    {formatEur(inputs[s.key])}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={inputs[s.key]}
                  onChange={(e) => set({ [s.key]: Number(e.target.value) } as Partial<CashflowInputs>)}
                  className="slider-input accent-blue-500"
                  aria-label={s.label}
                />
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-slate-800/80 bg-[#0d1322] p-4">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Info className="h-3.5 w-3.5 text-blue-400" />
                Category split of your variable spend
              </h4>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                  Math.abs(splitTotalPct - 100) < 0.5 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {splitTotalPct}% of variable spend
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Adjust how your variable spend breaks down. Fixed bills stay in Housing/Bills.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {CATEGORIES.filter((c) => c !== 'Housing/Bills').map((cat) => (
                <div key={cat}>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <label className="text-[11px] font-medium text-slate-300">{cat}</label>
                    <span className="rounded border border-slate-700 bg-[#0b101b] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-blue-400">
                      {Math.round(split[cat] * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={Math.round(split[cat] * 100)}
                    onChange={(e) => setSplitPct(cat, Number(e.target.value))}
                    className="slider-input accent-blue-500"
                    aria-label={`${cat} share of variable spend`}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-[#0b101b] p-6 shadow-xl">
          <h3 className="font-display text-base font-semibold text-white">
            Drop your bank statement
          </h3>
          <p className="mb-4 mt-0.5 text-xs text-slate-400">
            CSV with Date, Description, Amount columns (Revolut, AIB, Bank of Ireland). Parsing
            happens entirely on your device.
          </p>
          <p className="-mt-2 mb-4 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Info className="h-3 w-3 shrink-0" />
            Currently supports CSV or sliders (PDF bank statement support coming soon).
          </p>

          {!csv ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void handleFile(file);
              }}
              onClick={() => fileInput.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                dragOver
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-700 bg-[#0d1322] hover:border-blue-500/50 hover:bg-blue-500/5'
              }`}
            >
              <UploadCloud className="h-8 w-8 text-blue-400" />
              <p className="mt-3 text-sm font-medium text-white">
                Drag & drop your CSV here
              </p>
              <p className="mt-1 text-xs text-slate-400">or click to browse</p>
              <input
                ref={fileInput}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {csv.transactions.length.toLocaleString('en-IE')} transactions parsed
                    </p>
                    <p className="text-xs text-slate-300">
                      {csv.months.length} month{csv.months.length === 1 ? '' : 's'} of history
                      {csv.skippedRows > 0 && ` · ${csv.skippedRows} rows skipped (unreadable)`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={clearCsv}
                  className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" /> Remove
                </button>
              </div>

              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <label className="text-xs font-medium text-slate-300">
                    Monthly Net Income (from statement inflows)
                  </label>
                  <span className="rounded-md border border-slate-700 bg-[#0d1322] px-2 py-0.5 text-xs font-semibold tabular-nums text-blue-400">
                    {formatEur(csvIncome ?? 0)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={15000}
                  step={100}
                  value={csvIncome ?? inputs.monthlyIncome}
                  onChange={(e) => setCsvIncome(Number(e.target.value))}
                  className="slider-input accent-blue-500"
                  aria-label="Monthly Net Income"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
        </section>
      )}

      {/* Outputs */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#0b101b] p-4 shadow-xl transition-all hover:-translate-y-0.5 hover:border-slate-700">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-blue-400" />
            <span className="text-xs font-semibold text-slate-300">
              Next-Month Predicted Spend
            </span>
          </div>
          <div className="mt-2 font-display text-xl font-bold tabular-nums text-white">
            {formatEur(result.totalPredictedSpend)}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Smoothing (α = 0.55) + 3% inflation buffer
          </div>
        </div>
        <div className="rounded-xl border border-blue-500/30 bg-[#0b101b] p-4 shadow-xl transition-all hover:-translate-y-0.5 hover:border-blue-500/50">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-blue-400" />
            <span className="text-xs font-semibold text-slate-300">
              Projected Investable Surplus
            </span>
          </div>
          <div
            className={`mt-2 font-display text-xl font-bold tabular-nums ${
              result.investableSurplus >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatEur(result.investableSurplus)}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Income − predicted spend, after tax-safe buffer
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0b101b] p-4 shadow-xl transition-all hover:-translate-y-0.5 hover:border-slate-700">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-slate-400" />
            <span className="text-xs font-semibold text-slate-300">Target Monthly Savings</span>
          </div>
          <div className="mt-2 font-display text-xl font-bold tabular-nums text-white">
            {formatEur(inputs.targetSavings)}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {result.investableSurplus >= inputs.targetSavings
              ? 'On track — surplus covers your target'
              : `Shortfall of ${formatEur(inputs.targetSavings - Math.max(result.investableSurplus, 0))}`}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#0b101b] p-6 shadow-xl">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-white">
            Current vs Forecasted Spend by Category
          </h3>
          <span className="rounded-full border border-slate-700 bg-[#0d1322] px-2.5 py-1 text-[11px] font-medium text-blue-300">
            next-month forecast
          </span>
        </div>
        <ForecastChart forecasts={result.categoryForecasts} />
      </section>

      {/* CTA */}
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-blue-500/30 bg-gradient-to-r from-[#0d1b36] to-[#0b101b] p-6 text-center shadow-xl">
        <p className="text-sm font-medium text-slate-200">
          {canSimulate
            ? `You could invest ${formatEur(surplus)}/month — see what it grows to after Irish tax.`
            : 'Increase your surplus above €100 to run a FIRE simulation.'}
        </p>
        <button
          onClick={() => onSimulateSurplus(surplus)}
          disabled={!canSimulate}
          className="group flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Simulate This Surplus in Irish Tax & FIRE Calculator
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}

function ModeTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
        active
          ? 'bg-blue-600 text-white shadow-sm'
          : 'text-slate-400 hover:bg-[#0d1322] hover:text-slate-200'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function avg(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}
