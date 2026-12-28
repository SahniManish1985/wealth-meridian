import { useMemo, useState } from 'react';
import { Check, Copy, Info, TrendingUp, TrendingDown, Wallet, Receipt, PiggyBank } from 'lucide-react';
import { simulate, formatEur, type SimInputs, type AssetClassResult } from '@/lib/taxEngine';
import ComparisonChart from './ComparisonChart';
import { InfoTerm } from './InfoTerm';

interface SimulatorProps {
  inputs: SimInputs;
  onChange: (inputs: SimInputs) => void;
}

const CARD_STYLES: Record<
  AssetClassResult['key'],
  { ring: string; icon: React.ReactNode; note: React.ReactNode }
> = {
  etf: {
    ring: 'border-slate-800 bg-[#0b101b] hover:border-slate-700',
    icon: <TrendingUp className="h-4 w-4 text-blue-400" />,
    note: (
      <span>
        8-yr <InfoTerm term="Deemed Disposal" /> · 35% <InfoTerm term="Exit Tax" />
      </span>
    ),
  },
  stocks: {
    ring: 'border-blue-500/30 bg-[#0b101b] hover:border-blue-500/50',
    icon: <Wallet className="h-4 w-4 text-emerald-400" />,
    note: '31% CGT · €1,270 annual exemption',
  },
  savings: {
    ring: 'border-slate-800 bg-[#0b101b] hover:border-slate-700',
    icon: <PiggyBank className="h-4 w-4 text-slate-400" />,
    note: (
      <span>
        33% <InfoTerm term="DIRT" /> on all interest
      </span>
    ),
  },
};

export default function Simulator({ inputs, onChange }: SimulatorProps) {
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => simulate(inputs), [inputs]);

  const set = (patch: Partial<SimInputs>) => onChange({ ...inputs, ...patch });

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText());
    } catch {
      const ta = document.createElement('textarea');
      ta.value = summaryText();
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const summaryText = () =>
    [
      `Wealth Meridian — Irish Tax & FIRE Simulation`,
      ``,
      `Assumptions: ${formatEur(inputs.initialInvestment)} initial, ${formatEur(
        inputs.monthlyContribution,
      )}/month, ${inputs.years} years at ${inputs.annualReturn}% p.a. gross.`,
      ``,
      `NET (post-tax) portfolio value at year ${inputs.years}:`,
      ...([result.etf, result.stocks, result.savings].map(
        (r) => `• ${r.label}: ${formatEur(r.netValue)} (tax paid: ${formatEur(r.taxPaid)})`,
      )),
      ``,
      `Best after-tax outcome: ${result.best.label} at ${formatEur(result.best.netValue)}.`,
      `Tax drag vs tax-free growth: ${formatEur(
        result.worst.grossValue - result.worst.netValue,
      )} on the least efficient option.`,
      ``,
      `Educational Tax Modeling Tool — Not regulated financial advice.`,
    ].join('\n');

  return (
    <div className="flex flex-col gap-5 text-slate-100">
      <section className="rounded-2xl border border-slate-800 bg-[#0b101b] p-6 shadow-xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Irish Tax & FIRE Simulator
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Model net portfolio value across Ireland's three tax regimes.
            </p>
          </div>
          <button
            onClick={copySummary}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-blue-600 text-white hover:bg-blue-500 active:scale-95'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Summary'}
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <SliderField
            label="Initial Investment"
            value={formatEur(inputs.initialInvestment)}
            min={0}
            max={100000}
            step={1000}
            raw={inputs.initialInvestment}
            onChange={(v) => set({ initialInvestment: v })}
          />
          <SliderField
            label="Monthly Contribution"
            value={formatEur(inputs.monthlyContribution)}
            min={100}
            max={5000}
            step={50}
            raw={inputs.monthlyContribution}
            onChange={(v) => set({ monthlyContribution: v })}
          />
          <SliderField
            label="Time Horizon"
            value={`${inputs.years} years`}
            min={5}
            max={30}
            step={1}
            raw={inputs.years}
            onChange={(v) => set({ years: v })}
          />
          <SliderField
            label="Expected Annual Return"
            value={`${inputs.annualReturn.toFixed(1)}%`}
            min={4}
            max={12}
            step={0.5}
            raw={inputs.annualReturn}
            onChange={(v) => set({ annualReturn: v })}
          />
          <SliderField
            label="Savings Interest Rate (DIRT)"
            value={`${inputs.savingsRate.toFixed(1)}%`}
            min={0.5}
            max={6}
            step={0.1}
            raw={inputs.savingsRate}
            onChange={(v) => set({ savingsRate: v })}
          />
        </div>
        <p className="mt-3 text-[11px] text-slate-500">
          The Expected Annual Return drives the ETF and stock scenarios; the Savings Interest
          Rate applies only to the High-Yield Savings (DIRT) scenario.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#0b101b] p-6 shadow-xl">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-white">
            Net Portfolio Value Over Time
          </h3>
          <span className="rounded-full border border-slate-700 bg-[#0d1322] px-2.5 py-1 text-[11px] font-medium text-blue-300">
            after-tax
          </span>
        </div>
        <ComparisonChart inputs={inputs} result={result} />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {([result.etf, result.stocks, result.savings] as AssetClassResult[]).map((r) => {
          const style = CARD_STYLES[r.key];
          const isBest = r.key === result.best.key;
          return (
            <div
              key={r.key}
              className={`relative flex flex-col rounded-xl border p-4 shadow-xl transition-all duration-200 hover:-translate-y-0.5 ${style.ring}`}
            >
              {isBest && (
                <span className="absolute -top-2.5 right-3 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                  Best net
                </span>
              )}
              <div className="flex items-center gap-2">
                {style.icon}
                <span className="text-xs font-semibold text-slate-300">{r.label}</span>
              </div>
              <div className="mt-2">
                <div className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  Net In-Hand (After Tax)
                </div>
                <div className="font-display text-xl font-bold tabular-nums text-white">
                  {formatEur(r.netValue)}
                </div>
              </div>
              <div className="mt-1 text-[11px] text-slate-400">{style.note}</div>
              <dl className="mt-3 space-y-1.5 border-t border-slate-800/80 pt-2.5 text-[11px]">
                <MetricRow label="Total Contributed" value={r.totalContributed} />
                <MetricRow label="Pre-Tax Value (Before Tax)" value={r.grossValue} />
                <MetricRow
                  label="Total Tax Paid"
                  value={r.taxPaid}
                  icon={<Receipt className="h-3 w-3" />}
                />
                {r.compoundingDrag > 0.5 && (
                  <MetricRow
                    label="Lost Compounding Drag (Yr 8 Tax)"
                    value={r.compoundingDrag}
                    icon={<TrendingDown className="h-3 w-3" />}
                  />
                )}
                <div className="flex items-center justify-between border-t border-slate-800/80 pt-1.5">
                  <dt className="font-medium text-slate-300">Net In-Hand (After Tax)</dt>
                  <dd className="text-sm font-semibold tabular-nums text-emerald-400">
                    {formatEur(r.netValue)}
                  </dd>
                </div>
              </dl>
              {r.key === 'savings' && (
                <p className="mt-2 rounded-md border border-slate-800 bg-[#0d1322] px-2.5 py-1.5 text-[10px] leading-relaxed text-slate-400">
                  Assumes {inputs.savingsRate.toFixed(1)}% annual interest with 33%{' '}
                  <InfoTerm term="DIRT" /> deducted on interest earned.
                </p>
              )}
            </div>
          );
        })}
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-[#0d1322] px-4 py-3 text-[11px] leading-relaxed text-slate-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
        <p>
          <InfoTerm term="Exit Tax" /> on ETFs applies at year 8 (<InfoTerm term="Deemed Disposal" />
          ) and at final disposal. Stocks assume annual harvesting of the €1,270 CGT exemption
          and a final disposal. Savings assume <InfoTerm term="DIRT" /> is deducted as interest
          accrues. Returns are illustrative, not guaranteed.
        </p>
      </div>
    </div>
  );
}

interface MetricRowProps {
  label: string;
  value: number;
  icon?: React.ReactNode;
}

function MetricRow({ label, value, icon }: MetricRowProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="flex items-center gap-1 text-slate-400">
        {icon}
        {label}
      </dt>
      <dd className="font-medium tabular-nums text-slate-200">{formatEur(value)}</dd>
    </div>
  );
}

interface SliderFieldProps {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  raw: number;
  onChange: (v: number) => void;
}

function SliderField({ label, value, min, max, step, raw, onChange }: SliderFieldProps) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label className="text-xs font-medium text-slate-300">{label}</label>
        <span className="rounded-md border border-slate-700 bg-[#0d1322] px-2 py-0.5 text-xs font-semibold tabular-nums text-blue-400">
          {value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={raw}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider-input accent-blue-500"
        aria-label={label}
      />
      <div className="mt-1 flex justify-between text-[10px] text-slate-500">
        <span>
          {min >= 1000 ? `${min / 1000}k` : min}
          {label === 'Time Horizon'
            ? ' yr'
            : label === 'Expected Annual Return' || label.includes('Rate')
              ? '%'
              : '€'}
        </span>
        <span>
          {max >= 1000 ? `${max / 1000}k` : max}
          {label === 'Time Horizon'
            ? ' yr'
            : label === 'Expected Annual Return' || label.includes('Rate')
              ? '%'
              : '€'}
        </span>
      </div>
    </div>
  );
}
