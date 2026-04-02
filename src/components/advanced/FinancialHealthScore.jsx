import { useMemo, useState } from 'react';
import { calculateFinancialHealthScore } from '../../lib/advanced';
import { formatCurrency } from '../../lib/format';

function FinancialHealthScore() {
  const [monthlyIncome, setMonthlyIncome] = useState(120000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(65000);
  const [totalInvestments, setTotalInvestments] = useState(1500000);
  const [liabilities, setLiabilities] = useState(300000);

  const health = useMemo(
    () => calculateFinancialHealthScore({ monthlyIncome, monthlyExpenses, totalInvestments, liabilities }),
    [monthlyIncome, monthlyExpenses, totalInvestments, liabilities]
  );

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white/90 p-4">
      <h3 className="text-sm font-semibold text-slate-900">Financial Health Score</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          type="number"
          value={monthlyIncome}
          onChange={(e) => setMonthlyIncome(Number(e.target.value))}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
          placeholder="Monthly Income"
        />
        <input
          type="number"
          value={monthlyExpenses}
          onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
          placeholder="Monthly Expenses"
        />
        <input
          type="number"
          value={totalInvestments}
          onChange={(e) => setTotalInvestments(Number(e.target.value))}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
          placeholder="Total Investments"
        />
        <input
          type="number"
          value={liabilities}
          onChange={(e) => setLiabilities(Number(e.target.value))}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
          placeholder="Liabilities"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-blue-50 p-3">
        <p className="text-xs uppercase tracking-wide text-blue-700">Score</p>
        <p className="text-2xl font-bold text-slate-900">{health.score} / 100</p>
        <p className="text-xs text-slate-600">{health.band}</p>
        <p className="mt-2 text-xs text-slate-600">
          Savings rate: {(health.savingsRate * 100).toFixed(1)}% | Corpus cover: {(health.corpusCoverage * 100).toFixed(1)}%
        </p>
        <p className="text-xs text-slate-600">
          Annual cashflow left: {formatCurrency((monthlyIncome - monthlyExpenses) * 12)}
        </p>
      </div>
    </section>
  );
}

export default FinancialHealthScore;
