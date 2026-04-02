import { useMemo, useState } from 'react';
import { calculateEMI, calculateSIP } from '../../lib/calculations';
import { formatCurrency } from '../../lib/format';

function EmiDecisionLab({ principal, annualRate, years, result }) {
  const [monthlyRent, setMonthlyRent] = useState(35000);
  const [rentInvestReturn, setRentInvestReturn] = useState(12);
  const [homeAppreciation, setHomeAppreciation] = useState(5);

  const rentVsBuy = useMemo(() => {
    const yearsHorizon = Math.max(1, Math.round(years));
    const rentGap = Math.max(0, result.monthlyResult - monthlyRent);
    const investCorpus = calculateSIP({
      monthlyInvestment: rentGap,
      annualRate: rentInvestReturn,
      years: yearsHorizon
    }).totalValue;

    const homeFutureValue = principal * Math.pow(1 + homeAppreciation / 100, yearsHorizon);
    const buyNetWorth = Math.max(0, homeFutureValue - (result.timeline.at(-1)?.value || 0));

    return { rentGap, investCorpus, buyNetWorth };
  }, [result, monthlyRent, rentInvestReturn, years, principal, homeAppreciation]);

  const heatmap = useMemo(() => {
    const rateSet = [Math.max(1, annualRate - 0.5), annualRate, annualRate + 0.5];
    const tenureSet = [Math.max(5, years - 5), years, Math.min(35, years + 5)];
    return {
      rateSet,
      tenureSet,
      emiByCell: tenureSet.map((tenure) =>
        rateSet.map((rate) =>
          calculateEMI({
            principal,
            annualRate: rate,
            years: tenure
          }).monthlyResult
        )
      )
    };
  }, [annualRate, years, principal]);

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white/90 p-4">
      <h3 className="text-base font-semibold text-slate-900">Decision Lab</h3>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-sm font-semibold text-slate-900">Rent vs Buy</p>
        <div className="mt-2 grid gap-2 md:grid-cols-3">
          <label className="text-xs text-slate-700">
            Monthly Rent
            <input
              type="number"
              min={0}
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-900"
            />
          </label>
          <label className="text-xs text-slate-700">
            Rent Gap SIP Return (%)
            <input
              type="number"
              min={1}
              step={0.1}
              value={rentInvestReturn}
              onChange={(e) => setRentInvestReturn(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-900"
            />
          </label>
          <label className="text-xs text-slate-700">
            Home Appreciation (%)
            <input
              type="number"
              min={0}
              step={0.1}
              value={homeAppreciation}
              onChange={(e) => setHomeAppreciation(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-900"
            />
          </label>
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-blue-50 p-2 text-sm text-slate-700">
            Renting + investing difference ({formatCurrency(rentVsBuy.rentGap)} monthly) may grow to{' '}
            <strong>{formatCurrency(rentVsBuy.investCorpus)}</strong>.
          </div>
          <div className="rounded-lg border border-slate-200 bg-blue-50 p-2 text-sm text-slate-700">
            Buying scenario projected home-equity value: <strong>{formatCurrency(rentVsBuy.buyNetWorth)}</strong>.
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="text-sm font-semibold text-slate-900">EMI Heatmap (Rate × Tenure)</p>
        <div className="mt-2 overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="px-2 py-1">Tenure \\ Rate</th>
                {heatmap.rateSet.map((rate) => (
                  <th key={rate} className="px-2 py-1">
                    {rate.toFixed(1)}%
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {heatmap.tenureSet.map((tenure, rowIndex) => (
                <tr key={tenure} className="border-b border-slate-100">
                  <td className="px-2 py-1 text-slate-700">{tenure} years</td>
                  {heatmap.emiByCell[rowIndex].map((emi) => (
                    <td key={`${tenure}-${emi}`} className="px-2 py-1 font-medium text-slate-900">
                      {formatCurrency(emi)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default EmiDecisionLab;
