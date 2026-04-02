import { useMemo, useState } from 'react';
import { formatCurrency } from '../../lib/format';

function getAffordabilityBand(ratio) {
  if (ratio < 0.3) {
    return { label: 'Healthy', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  }
  if (ratio < 0.5) {
    return { label: 'Moderate', tone: 'text-amber-700 bg-amber-50 border-amber-200' };
  }
  return { label: 'Aggressive', tone: 'text-rose-700 bg-rose-50 border-rose-200' };
}

function EmiPowerTools({
  result,
  baselineResult,
  processingFee,
  extraMonthlyPayment,
  annualPrepayment,
  onChangeExtraMonthlyPayment,
  onChangeAnnualPrepayment
}) {
  const [monthlyIncome, setMonthlyIncome] = useState(100000);
  const [scheduleView, setScheduleView] = useState('yearly');

  const affordabilityRatio = result.monthlyResult / Math.max(1, monthlyIncome);
  const affordability = getAffordabilityBand(affordabilityRatio);

  const prepaymentSummary = useMemo(() => {
    const interestSaved = Math.max(0, baselineResult.totalInterest - result.totalInterest);
    const yearsSaved = Math.max(0, baselineResult.months / 12 - result.months / 12);
    return { interestSaved, yearsSaved };
  }, [baselineResult, result]);

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white/90 p-4">
      <h3 className="text-base font-semibold text-slate-900">EMI Power Tools</h3>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-blue-50 p-3">
          <p className="text-sm font-semibold text-slate-900">Prepayment Impact</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <label className="text-xs text-slate-700">
              Extra Monthly Payment
              <input
                type="number"
                min={0}
                step={500}
                value={extraMonthlyPayment}
                onChange={(e) => onChangeExtraMonthlyPayment(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-900"
              />
            </label>
            <label className="text-xs text-slate-700">
              Annual Prepayment
              <input
                type="number"
                min={0}
                step={5000}
                value={annualPrepayment}
                onChange={(e) => onChangeAnnualPrepayment(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-900"
              />
            </label>
          </div>
          <p className="mt-1 text-sm text-slate-700">
            Interest saved: <strong>{formatCurrency(prepaymentSummary.interestSaved)}</strong>
          </p>
          <p className="text-sm text-slate-700">
            Time shaved off: <strong>{prepaymentSummary.yearsSaved.toFixed(1)} years</strong>
          </p>
          {prepaymentSummary.interestSaved <= 0 && prepaymentSummary.yearsSaved <= 0 && (
            <p className="mt-1 text-xs text-slate-600">
              Add extra payment above to see savings and tenure reduction.
            </p>
          )}
          {processingFee > 0 && (
            <p className="mt-1 text-xs text-slate-600">
              Includes processing fee assumption of {processingFee}%.
            </p>
          )}
        </div>

        <div className={`rounded-xl border p-3 ${affordability.tone}`}>
          <p className="text-sm font-semibold">Affordability Check</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
            <label className="text-xs text-slate-700">
              Monthly Income
              <input
                type="number"
                min={1}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-900"
              />
            </label>
            <p className="text-sm font-semibold">
              {affordability.label} ({(affordabilityRatio * 100).toFixed(1)}%)
            </p>
          </div>
        </div>
      </div>

      <details className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <summary className="cursor-pointer text-sm font-semibold text-slate-800">
          Interactive Amortization Schedule
        </summary>
        <div className="mt-3 space-y-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => setScheduleView('yearly')}
              className={`rounded-md px-2 py-1 font-semibold ${
                scheduleView === 'yearly' ? 'bg-blue-100 text-blue-700' : 'text-slate-600'
              }`}
            >
              Yearly
            </button>
            <button
              type="button"
              onClick={() => setScheduleView('monthly')}
              className={`rounded-md px-2 py-1 font-semibold ${
                scheduleView === 'monthly' ? 'bg-blue-100 text-blue-700' : 'text-slate-600'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>
        <div className="mt-2 max-h-72 overflow-auto">
          <table className="min-w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="px-2 py-1">{scheduleView === 'yearly' ? 'Year' : 'Month'}</th>
                <th className="px-2 py-1">Principal Paid</th>
                <th className="px-2 py-1">Interest Paid</th>
                <th className="px-2 py-1">Closing Balance</th>
              </tr>
            </thead>
            <tbody>
              {scheduleView === 'yearly' &&
                result.amortizationSchedule.map((row) => (
                  <tr key={`y-${row.year}`} className="border-b border-slate-100">
                    <td className="px-2 py-1 text-slate-700">Year {row.year}</td>
                    <td className="px-2 py-1 text-slate-700">{formatCurrency(row.principalPaid)}</td>
                    <td className="px-2 py-1 text-slate-700">{formatCurrency(row.interestPaid)}</td>
                    <td className="px-2 py-1 font-semibold text-slate-900">{formatCurrency(row.closingBalance)}</td>
                  </tr>
                ))}
              {scheduleView === 'monthly' &&
                result.monthlySchedule.map((row) => (
                  <tr key={`m-${row.month}`} className="border-b border-slate-100">
                    <td className="px-2 py-1 text-slate-700">
                      Month {row.month} <span className="text-slate-400">(Y{row.year})</span>
                    </td>
                    <td className="px-2 py-1 text-slate-700">{formatCurrency(row.principalPaid)}</td>
                    <td className="px-2 py-1 text-slate-700">{formatCurrency(row.interestPaid)}</td>
                    <td className="px-2 py-1 font-semibold text-slate-900">{formatCurrency(row.closingBalance)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

export default EmiPowerTools;
