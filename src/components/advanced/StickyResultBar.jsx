import { formatCurrency } from '../../lib/format';

function StickyResultBar({ result }) {
  if (!result) {
    return null;
  }

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-blue-200/50 bg-[rgba(19,14,42,0.94)] px-3 py-2 shadow-soft md:hidden">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[10px] uppercase tracking-wide text-violet-200">Monthly</p>
          <p className="text-xs font-semibold text-violet-50">{formatCurrency(result.monthlyResult)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-violet-200">Interest</p>
          <p className="text-xs font-semibold text-violet-50">{formatCurrency(result.totalInterest)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-violet-200">Total</p>
          <p className="text-xs font-semibold text-violet-50">{formatCurrency(result.totalValue)}</p>
        </div>
      </div>
    </div>
  );
}

export default StickyResultBar;
