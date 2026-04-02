import { useEffect, useMemo, useState } from 'react';
import SliderInput from '../ui/SliderInput';
import { formatCurrency } from '../../lib/format';
import QuickInputPresets from './QuickInputPresets';

function ScenarioResult({ label, result }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-blue-50 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{label}</p>
      <p className="mt-1 text-xs text-slate-600">Monthly: {formatCurrency(result.monthlyResult)}</p>
      <p className="text-xs text-slate-600">Interest: {formatCurrency(result.totalInterest)}</p>
      <p className="text-sm font-semibold text-slate-900">Total: {formatCurrency(result.totalValue)}</p>
    </div>
  );
}

function ScenarioSimulator({
  title = 'Scenario Simulator',
  fields = [],
  baseInputs,
  calculate,
  presets = [],
  onApplyScenario
}) {
  const [compareMode, setCompareMode] = useState(false);
  const [scenarioA, setScenarioA] = useState(baseInputs);
  const [scenarioB, setScenarioB] = useState(baseInputs);

  useEffect(() => {
    setScenarioA(baseInputs);
    setScenarioB(baseInputs);
  }, [baseInputs]);

  const resultA = useMemo(() => calculate(scenarioA), [calculate, scenarioA]);
  const resultB = useMemo(() => calculate(scenarioB), [calculate, scenarioB]);

  const updateScenario = (setter, key, value) => {
    setter((prev) => ({ ...prev, [key]: Number(value) }));
  };

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white/90 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <label className="inline-flex items-center gap-2 text-xs text-slate-700">
          <input type="checkbox" checked={compareMode} onChange={(e) => setCompareMode(e.target.checked)} />
          Compare mode
        </label>
      </div>

      <QuickInputPresets presets={presets} onApply={(values) => setScenarioA((prev) => ({ ...prev, ...values }))} />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Scenario A</p>
          {fields.map((field) => (
            <SliderInput
              key={`a-${field.key}`}
              label={field.label}
              value={scenarioA[field.key]}
              onChange={(next) => updateScenario(setScenarioA, field.key, next)}
              min={field.min}
              max={field.max}
              step={field.step}
              suffix={field.suffix}
              hint={field.hint}
            />
          ))}
          <button
            type="button"
            onClick={() => onApplyScenario?.(scenarioA)}
            className="rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white"
          >
            Apply Scenario A to Calculator
          </button>
        </div>

        {compareMode && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Scenario B</p>
            {fields.map((field) => (
              <SliderInput
                key={`b-${field.key}`}
                label={field.label}
                value={scenarioB[field.key]}
                onChange={(next) => updateScenario(setScenarioB, field.key, next)}
                min={field.min}
                max={field.max}
                step={field.step}
                suffix={field.suffix}
                hint={field.hint}
              />
            ))}
          </div>
        )}
      </div>

      <div className={`grid gap-3 ${compareMode ? 'md:grid-cols-2' : 'md:grid-cols-1'}`}>
        <ScenarioResult label="Scenario A" result={resultA} />
        {compareMode && <ScenarioResult label="Scenario B" result={resultB} />}
      </div>
    </section>
  );
}

export default ScenarioSimulator;
