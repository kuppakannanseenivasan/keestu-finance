import { useMemo, useState } from 'react';
import { calculateGoalSIP } from '../../lib/calculations';
import { formatCurrency } from '../../lib/format';

function ReverseCalculator({ defaultRate = 12, defaultYears = 15 }) {
  const [targetAmount, setTargetAmount] = useState(10000000);
  const [annualRate, setAnnualRate] = useState(defaultRate);
  const [years, setYears] = useState(defaultYears);
  const [existingCorpus, setExistingCorpus] = useState(0);

  const reverse = useMemo(
    () => calculateGoalSIP({ targetAmount, years, annualRate, existingCorpus }),
    [targetAmount, years, annualRate, existingCorpus]
  );

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white/90 p-4">
      <h3 className="text-sm font-semibold text-slate-900">Reverse Calculator</h3>
      <p className="text-xs text-slate-600">Compute required monthly investment for your target corpus.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          type="number"
          min={1}
          value={targetAmount}
          onChange={(e) => setTargetAmount(Number(e.target.value))}
          placeholder="Target Amount"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
        />
        <input
          type="number"
          min={1}
          max={40}
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
          placeholder="Years"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
        />
        <input
          type="number"
          min={0}
          max={30}
          step={0.1}
          value={annualRate}
          onChange={(e) => setAnnualRate(Number(e.target.value))}
          placeholder="Expected Return %"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
        />
        <input
          type="number"
          min={0}
          value={existingCorpus}
          onChange={(e) => setExistingCorpus(Number(e.target.value))}
          placeholder="Existing Corpus"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
        />
      </div>
      <div className="rounded-xl border border-slate-200 bg-blue-50 p-3 text-sm text-slate-700">
        Required monthly investment: <strong>{formatCurrency(reverse.requiredMonthlyInvestment)}</strong>
      </div>
    </section>
  );
}

export default ReverseCalculator;
