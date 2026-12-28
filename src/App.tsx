import { useState } from 'react';
import { Compass } from 'lucide-react';
import Simulator from '@/components/Simulator';
import ChatPanel from '@/components/ChatPanel';
import Cashflow from '@/components/Cashflow';
import ActivityLog from '@/components/ActivityLog';
import ProHub from '@/components/ProHub';
import type { SimInputs } from '@/lib/taxEngine';

type Tab = 'dashboard' | 'cashflow' | 'activity' | 'pro';

// Set to true when Pro Tools are ready for everyone.
// While false, only you can view it by opening ?pro=1 in the URL.
const SHOW_PRO_FOR_ALL = false;

export default function App() {
  const canAccessPro =
    SHOW_PRO_FOR_ALL ||
    (typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('pro') === '1');

  const [tab, setTab] = useState<Tab>('dashboard');
  const [inputs, setInputs] = useState<SimInputs>({
    initialInvestment: 10000,
    monthlyContribution: 500,
    years: 20,
    annualReturn: 7,
    savingsRate: 3.0,
  });

  const handleSimulateSurplus = (monthlySurplus: number) => {
    setInputs((prev) => ({
      ...prev,
      monthlyContribution: Math.min(Math.max(Math.round(monthlySurplus / 50) * 50, 100), 5000),
    }));
    setTab('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'dashboard', label: 'Tax & FIRE Simulator' },
    { key: 'cashflow', label: 'Cashflow & Surplus Forecaster' },
    { key: 'activity', label: 'Thesis & Activity Log' },
    ...(canAccessPro ? [{ key: 'pro' as Tab, label: 'Pro Tools' }] : []),
  ];

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0b101b]/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between py-3.5">
            <button
              onClick={() => setTab('dashboard')}
              className="flex items-center gap-3 text-left"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-md shadow-blue-600/20">
                <Compass className="h-5 w-5 text-white" />
              </span>
              <div>
                <h1 className="font-display text-lg font-bold leading-tight text-white">
                  Wealth Meridian
                </h1>
                <p className="text-[11px] font-medium tracking-wide text-blue-400">
                  AI Irish Tax & Wealth Co-Pilot
                </p>
              </div>
            </button>
            <span className="hidden rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-[11px] font-medium text-blue-300 sm:block">
              Republic of Ireland · Retail Investor Edition
            </span>
          </div>
          <nav className="flex gap-1 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`relative whitespace-nowrap px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                  tab === t.key
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
                <span
                  className={`absolute inset-x-2 bottom-0 h-0.5 rounded-full transition-all duration-200 ${
                    tab === t.key ? 'bg-blue-500' : 'bg-transparent'
                  }`}
                />
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {tab === 'dashboard' ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Simulator inputs={inputs} onChange={setInputs} />
            <ChatPanel />
          </div>
        ) : tab === 'cashflow' ? (
          <div className="mx-auto max-w-4xl">
            <Cashflow onSimulateSurplus={handleSimulateSurplus} />
          </div>
        ) : tab === 'pro' && canAccessPro ? (
          <ProHub />
        ) : (
          <div className="mx-auto max-w-4xl">
            <ActivityLog />
          </div>
        )}
      </main>
    </div>
  );
}
