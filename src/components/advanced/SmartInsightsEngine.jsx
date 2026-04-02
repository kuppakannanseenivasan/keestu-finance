import { generateSmartInsights } from '../../lib/advanced';

function SmartInsightsEngine({ calculatorType, inputs, result }) {
  const { insights, losses } = generateSmartInsights({ calculatorType, inputs, result });
  const primaryInsight = insights[0] || 'Your current setup is valid based on provided assumptions.';
  const secondaryInsight = insights[1] || '';

  return (
    <section className="space-y-2 rounded-2xl border border-slate-200 bg-white/90 p-3">
      <h3 className="text-sm font-semibold text-slate-900">What This Means</h3>
      <p className="rounded-lg border border-slate-200 bg-blue-50 px-2 py-1 text-xs text-slate-700">
        {primaryInsight}
      </p>
      {secondaryInsight && (
        <p className="rounded-lg border border-slate-200 bg-blue-50 px-2 py-1 text-xs text-slate-700">
          {secondaryInsight}
        </p>
      )}
      {losses.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs font-semibold text-rose-700">Heads Up</p>
          {losses.map((item) => (
            <p key={item} className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs text-rose-700">
              {item}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}

export default SmartInsightsEngine;
