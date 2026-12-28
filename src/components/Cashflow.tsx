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
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${ Math.abs(splitTotalPct - 100) < 0.5 ? 'text-emerald-400' : 'text-amber-400' }`} > {splitTotalPct}\% of variable spend </span> </div> <p className="mt-1 text-[11px] text-slate-400"> Adjust how your variable spend breaks down. Fixed bills stay in Housing/Bills. </p> <div className="mt-3 grid gap-3 sm:grid-cols-2"> {CATEGORIES.filter((c) => c !== 'Housing/Bills').map((cat) => ( <div key={cat}> <div className="mb-1.5 flex items-baseline justify-between"> <label className="text-[11px] font-medium text-slate-300">{cat}</label> <span className="rounded border border-slate-700 bg-[#0b101b] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-blue-400"> {Math.round(split[cat] * 100)}\% </span> </div> <input type="range" min={0} max={100} step={1} value={Math.round(split[cat] * 100)} onChange={(e) => setSplitPct(cat, Number(e.target.value))} className="slider-input accent-blue-500" aria-label={`${cat} share of variable spend`}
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
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6
