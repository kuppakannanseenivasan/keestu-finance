import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CalculatorLayout from '../components/layout/CalculatorLayout';
import SliderInput from '../components/ui/SliderInput';
import { calculateCompound } from '../lib/calculations';
import { calculatorCopy } from '../data/content';
import ResultPanel from '../components/ResultPanel';
import ScenarioSimulator from '../components/advanced/ScenarioSimulator';
import QuickInputPresets from '../components/advanced/QuickInputPresets';
import ReverseCalculator from '../components/advanced/ReverseCalculator';
import StickyResultBar from '../components/advanced/StickyResultBar';
import InterestingThings from '../components/InterestingThings';
import { useHistoryTracker } from '../hooks/useHistoryTracker';

function CompoundPage() {
  const [searchParams] = useSearchParams();
  const [principal, setPrincipal] = useState(() => Number(searchParams.get('principal')) || 200000);
  const [annualRate, setAnnualRate] = useState(() => Number(searchParams.get('rate')) || 8);
  const [years, setYears] = useState(() => Number(searchParams.get('years')) || 10);
  const [frequency, setFrequency] = useState(() => Number(searchParams.get('frequency')) || 1);

  const result = useMemo(
    () =>
      calculateCompound({
        principal,
        annualRate,
        years,
        compoundsPerYear: frequency
      }),
    [principal, annualRate, years, frequency]
  );

  const insight = `At ${annualRate}% return, your money can potentially become ${Math.round(
    result.totalValue / principal
  )}x over this timeline.`;

  const applyPreset = (preset) => {
    setPrincipal(preset.principal ?? principal);
    setAnnualRate(preset.annualRate ?? annualRate);
    setYears(preset.years ?? years);
    setFrequency(preset.frequency ?? frequency);
  };

  const scenarioFields = [
    { key: 'principal', label: 'Principal', min: 10000, max: 10000000, step: 10000, suffix: '₹' },
    { key: 'annualRate', label: 'Interest Rate', min: 1, max: 25, step: 0.1, suffix: '%' },
    { key: 'years', label: 'Years', min: 1, max: 40, step: 1, suffix: 'yr' },
    { key: 'frequency', label: 'Compounds/Year', min: 1, max: 24, step: 1 }
  ];

  const calculateScenario = (inputs) =>
    calculateCompound({
      principal: inputs.principal,
      annualRate: inputs.annualRate,
      years: inputs.years,
      compoundsPerYear: inputs.frequency
    });

  useHistoryTracker({
    calculatorType: 'compound',
    inputs: { principal, annualRate, years, frequency },
    result
  });

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <CalculatorLayout
        title={calculatorCopy.compound.title}
        description={calculatorCopy.compound.description}
        sideContent={
          <ResultPanel
            title="Compound Interest Calculator"
            result={result}
            insight={insight}
            lineLabel="Maturity Value"
            calculatorType="compound"
            inputs={{ principal, annualRate, years }}
          />
        }
      >
        <div className="space-y-4">
          <QuickInputPresets
            onApply={applyPreset}
            presets={[
              { label: 'Safe', values: { principal: 200000, annualRate: 7, years: 10, frequency: 1 } },
              { label: 'Balanced', values: { principal: 500000, annualRate: 10, years: 15, frequency: 4 } },
              { label: 'High Growth', values: { principal: 1000000, annualRate: 13, years: 20, frequency: 12 } }
            ]}
          />
          <SliderInput
            label="Principal Amount"
            tooltip="Initial invested amount"
            hint="₹10k - ₹1Cr"
            value={principal}
            onChange={setPrincipal}
            min={10000}
            max={10000000}
            step={10000}
            suffix="₹"
          />
          <SliderInput
            label="Interest Rate"
            tooltip="Expected annual growth"
            hint="1% - 25%"
            value={annualRate}
            onChange={setAnnualRate}
            min={1}
            max={25}
            step={0.1}
            suffix="%"
          />
          <SliderInput
            label="Time Period"
            tooltip="Investment duration"
            hint="1 - 40 years"
            value={years}
            onChange={setYears}
            min={1}
            max={40}
            step={1}
            suffix="yr"
          />

          <SliderInput
            label="Compounds/Year"
            tooltip="1 yearly, 4 quarterly, 12 monthly"
            hint="1 - 24"
            value={frequency}
            onChange={setFrequency}
            min={1}
            max={24}
            step={1}
          />
        </div>
      </CalculatorLayout>

      <ScenarioSimulator
        title="Scenario Simulator (Compound)"
        fields={scenarioFields}
        baseInputs={{ principal, annualRate, years, frequency }}
        calculate={calculateScenario}
        onApplyScenario={applyPreset}
      />
      <ReverseCalculator defaultRate={annualRate} defaultYears={years} />
      <InterestingThings
        calculatorType="compound"
        inputs={{ principal, annualRate, years, frequency }}
        result={result}
      />
      <StickyResultBar result={result} />
    </div>
  );
}

export default CompoundPage;
