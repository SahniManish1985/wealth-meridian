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
    // Rebalance the other adjustable categories to keep the total at 100%.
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
      {/* Privacy
*/}
