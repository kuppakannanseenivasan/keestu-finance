import { useMemo, useState } from 'react';
import { calculateCompound, calculateEMI, calculateSIP } from '../lib/calculations';
import { formatCurrency } from '../lib/format';

function Block({ title, text }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-blue-50 p-3">
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-700">{text}</p>
    </div>
  );
}

function buildEmiMoves(inputs, result, config) {
  const principal = inputs.principal || 0;
  const annualRate = inputs.annualRate || 0;
  const years = inputs.years || 1;

  const rateDrop = Math.max(0, Number(config.rateDrop) || 0);
  const tenureTrim = Math.max(1, Number(config.tenureTrim) || 1);

  const rateCut = calculateEMI({ principal, annualRate: Math.max(0, annualRate - rateDrop), years });
  const shortTenure = calculateEMI({ principal, annualRate, years: Math.max(1, years - tenureTrim) });

  return [
    {
      title: 'Rate Drop Opportunity',
      text: `If rate drops by ${rateDrop.toFixed(1)}%, interest could reduce by ${formatCurrency(
        Math.max(0, result.totalInterest - rateCut.totalInterest)
      )}.`
    },
    {
      title: 'Tenure Trim',
      text: `Reducing tenure by ${tenureTrim} years can cut interest by ${formatCurrency(
        Math.max(0, result.totalInterest - shortTenure.totalInterest)
      )}.`
    },
    {
      title: 'Cost Reality',
      text: `You are paying ${formatCurrency(result.totalInterest)} as interest/charges on this plan.`
    }
  ];
}

function buildSipMoves(inputs, result, config) {
  const monthlyInvestment = inputs.monthlyInvestment || 0;
  const annualRate = inputs.annualRate || 0;
  const years = inputs.years || 1;

  const sipBoost = Math.max(1, Number(config.sipBoostPercent) || 1);
  const delayYears = Math.max(1, Number(config.delayYears) || 1);

  const plusTen = calculateSIP({ monthlyInvestment: monthlyInvestment * (1 + sipBoost / 100), annualRate, years });
  const delayed = calculateSIP({ monthlyInvestment, annualRate, years: Math.max(1, years - delayYears) });

  return [
    {
      title: `${sipBoost}% SIP Boost`,
      text: `Increasing SIP by ${sipBoost}% may add ${formatCurrency(
        Math.max(0, plusTen.totalValue - result.totalValue)
      )} extra wealth.`
    },
    {
      title: 'Delay Cost',
      text: `Delaying by ${delayYears} years may reduce your corpus by ${formatCurrency(
        Math.max(0, result.totalValue - delayed.totalValue)
      )}.`
    },
    {
      title: 'Compounding Gain',
      text: `${formatCurrency(result.totalInterest)} of your projected corpus is growth from returns.`
    }
  ];
}

function buildCompoundMoves(inputs, result, config) {
  const principal = inputs.principal || 0;
  const annualRate = inputs.annualRate || 0;
  const years = inputs.years || 1;
  const compoundsPerYear = inputs.frequency || 1;

  const extraYears = Math.max(1, Number(config.extraYears) || 1);
  const extraRateValue = Math.max(0.1, Number(config.extraRate) || 0.1);

  const extraYear = calculateCompound({ principal, annualRate, years: years + extraYears, compoundsPerYear });
  const extraRate = calculateCompound({
    principal,
    annualRate: annualRate + extraRateValue,
    years,
    compoundsPerYear
  });

  return [
    {
      title: `Stay ${extraYears} More Years`,
      text: `Holding ${extraYears} extra years may add ${formatCurrency(
        Math.max(0, extraYear.totalValue - result.totalValue)
      )} to maturity value.`
    },
    {
      title: `${extraRateValue.toFixed(1)}% Higher Return`,
      text: `Improving return by ${extraRateValue.toFixed(1)}% could increase maturity by ${formatCurrency(
        Math.max(0, extraRate.totalValue - result.totalValue)
      )}.`
    },
    {
      title: 'Growth Multiple',
      text: `Your current plan turns ${formatCurrency(principal)} into about ${formatCurrency(result.totalValue)}.`
    }
  ];
}

function InterestingThings({ calculatorType, inputs, result }) {
  const [config, setConfig] = useState({
    rateDrop: 0.5,
    tenureTrim: 5,
    sipBoostPercent: 10,
    delayYears: 2,
    extraYears: 3,
    extraRate: 1
  });

  const updateConfig = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: Number(value) }));
  };

  const items = useMemo(() => {
    if (calculatorType === 'emi') {
      return buildEmiMoves(inputs, result, config);
    }
    if (calculatorType === 'sip') {
      return buildSipMoves(inputs, result, config);
    }
    if (calculatorType === 'compound') {
      return buildCompoundMoves(inputs, result, config);
    }
    return [];
  }, [calculatorType, config, inputs, result]);

  if (!items.length) {
    return null;
  }

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white/90 p-4">
      <h3 className="text-base font-semibold text-slate-900">Interesting Things You Can Do</h3>
      <div className="grid gap-2 rounded-xl border border-slate-200 bg-blue-50 p-3 md:grid-cols-2">
        {calculatorType === 'emi' && (
          <>
            <label className="text-xs text-slate-700">
              Rate Drop Assumption (%)
              <input
                type="number"
                min={0.1}
                step={0.1}
                value={config.rateDrop}
                onChange={(e) => updateConfig('rateDrop', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm"
              />
            </label>
            <label className="text-xs text-slate-700">
              Tenure Cut Assumption (years)
              <input
                type="number"
                min={1}
                step={1}
                value={config.tenureTrim}
                onChange={(e) => updateConfig('tenureTrim', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm"
              />
            </label>
          </>
        )}
        {calculatorType === 'sip' && (
          <>
            <label className="text-xs text-slate-700">
              SIP Increase Assumption (%)
              <input
                type="number"
                min={1}
                step={1}
                value={config.sipBoostPercent}
                onChange={(e) => updateConfig('sipBoostPercent', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm"
              />
            </label>
            <label className="text-xs text-slate-700">
              Delay Assumption (years)
              <input
                type="number"
                min={1}
                step={1}
                value={config.delayYears}
                onChange={(e) => updateConfig('delayYears', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm"
              />
            </label>
          </>
        )}
        {calculatorType === 'compound' && (
          <>
            <label className="text-xs text-slate-700">
              Extra Holding Period (years)
              <input
                type="number"
                min={1}
                step={1}
                value={config.extraYears}
                onChange={(e) => updateConfig('extraYears', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm"
              />
            </label>
            <label className="text-xs text-slate-700">
              Return Improvement (%)
              <input
                type="number"
                min={0.1}
                step={0.1}
                value={config.extraRate}
                onChange={(e) => updateConfig('extraRate', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm"
              />
            </label>
          </>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {items.map((item) => (
          <Block key={item.title} title={item.title} text={item.text} />
        ))}
      </div>
    </section>
  );
}

export default InterestingThings;
