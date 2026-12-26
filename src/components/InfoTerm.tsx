import { useState } from 'react';

export const TERM_TOOLTIPS: Record<string, string> = {
  'deemed disposal':
    'Every 8 years, Ireland taxes unrealized gains on ETFs as if you sold them.',
  fifo: 'First-In, First-Out: when calculating CGT, the oldest shares you bought are treated as sold first.',
  'exit tax': 'Tax applied to gains on most Irish/EU-domiciled ETFs and investment funds.',
  dirt: 'Deposit Interest Retention Tax — 33% deducted on interest earned from bank savings.',
};

const TERM_SPLIT = /\b(deemed disposal|fifo|exit tax|DIRT)\b/gi;

export function InfoTerm({ term }: { term: string }) {
  const [open, setOpen] = useState(false);
  const tip = TERM_TOOLTIPS[term.toLowerCase()];
  if (!tip) return <span>{term}</span>;

  return (
    <span className="relative inline">
      <span>{term}</span>
      <button
        type="button"
        aria-label={`What does ${term} mean?`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
        className="ml-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-slate-400/70 align-super text-[8px] font-bold leading-none text-slate-500 transition-colors hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700"
      >
        ?
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-1.5 w-56 -translate-x-1/2 rounded-lg bg-navy-800 px-3 py-2 text-[11px] font-normal leading-relaxed text-white shadow-lg"
        >
          {tip}
        </span>
      )}
    </span>
  );
}

/** Renders text with known tax terms automatically wrapped in info tooltips. */
export function TermText({ text }: { text: string }) {
  const parts = text.split(TERM_SPLIT);
  if (parts.length === 1) return <span>{text}</span>;

  return (
    <>
      {parts.map((part, i) =>
        TERM_TOOLTIPS[part.toLowerCase()] ? (
          <InfoTerm key={i} term={part} />
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}
