import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CalculatorLayout from '../components/layout/CalculatorLayout';
import SliderInput from '../components/ui/SliderInput';
import { calculateGoalSIP, calculateSIP } from '../lib/calculations';
import { calculatorCopy } from '../data/content';
import ResultPanel from '../components/ResultPanel';
import Card from '../components/ui/Card';
import { formatCurrency } from '../lib/format';
import ScenarioSimulator from '../components/advanced/ScenarioSimulator';
import QuickInputPresets from '../components/advanced/QuickInputPresets';
import ReverseCalculator from '../components/advanced/ReverseCalculator';
import StickyResultBar from '../components/advanced/StickyResultBar';
import InterestingThings from '../components/InterestingThings';
import { useHistoryTracker } from '../hooks/useHistoryTracker';

function SipPage() {
  const [searchParams] = useSearchParams();
  const [monthlyInvestment, setMonthlyInvestment] = useState(
    () => Number(searchParams.get('monthlyInvestment')) || 5000
  );
  const [annualRate, setAnnualRate] = useState(() => Number(searchParams.get('rate')) || 12);
  const [years, setYears] = useState(() => Number(searchParams.get('years')) || 15);
  const [stepUp, setStepUp] = useState(() => Number(searchParams.get('stepUp')) || 0);

  const baseResult = useMemo(
    () => calculateSIP({ monthlyInvestment, annualRate, years }),
    [monthlyInvestment, annualRate, years]
  );

  const result = useMemo(() => {
    // Step-up estimation: bump monthly SIP every year by a fixed percent.
    const assumedMonthly = monthlyInvestment * Math.pow(1 + stepUp / 100, years / 2);
    return calculateSIP({ monthlyInvestment: assumedMonthly, annualRate, years });
  }, [baseResult, monthlyInvestment, stepUp, annualRate, years]);

  const insight = `If you invest ₹${monthlyInvestment}/month, you can target ${formatCurrency(
    result.totalValue
  )} in ${years} years.`;

  const [goalAmount, setGoalAmount] = useState(() => Number(searchParams.get('target')) || 5000000);
  const goalPlan = useMemo(
    () => calculateGoalSIP({ targetAmount: goalAmount, years, annualRate }),
    [goalAmount, years, annualRate]
  );

  const applyPreset = (preset) => {
    setMonthlyInvestment(preset.monthlyInvestment ?? monthlyInvestment);
    setAnnualRate(preset.annualRate ?? annualRate);
    setYears(preset.years ?? years);
    setStepUp(preset.stepUp ?? stepUp);
  };

  const scenarioFields = [
    { key: 'monthlyInvestment', label: 'Monthly SIP', min: 500, max: 200000, step: 500, suffix: '₹' },
    { key: 'annualRate', label: 'Expected Return', min: 1, max: 20, step: 0.1, suffix: '%' },
    { key: 'years', label: 'Years', min: 1, max: 40, step: 1, suffix: 'yr' },
    { key: 'stepUp', label: 'Yearly Step-Up', min: 0, max: 30, step: 1, suffix: '%' }
  ];

  const calculateScenario = (inputs) => {
    const assumedMonthly = inputs.monthlyInvestment * Math.pow(1 + inputs.stepUp / 100, inputs.years / 2);
    return calculateSIP({
      monthlyInvestment: assumedMonthly,
      annualRate: inputs.annualRate,
      years: inputs.years
    });
  };

  useHistoryTracker({
    calculatorType: 'sip',
    inputs: { monthlyInvestment, annualRate, years, stepUp, goalAmount },
    result
  });

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <CalculatorLayout
        title={calculatorCopy.sip.title}
        description={calculatorCopy.sip.description}
        sideContent={
          <ResultPanel
            title="SIP Calculator"
            result={result}
            insight={insight}
            lineLabel="Portfolio Value"
            calculatorType="sip"
            inputs={{ monthlyInvestment, annualRate, years, targetAmount: goalAmount }}
          />
        }
      >
        <div className="space-y-4">
          <QuickInputPresets
            onApply={applyPreset}
            presets={[
              { label: 'Starter', values: { monthlyInvestment: 3000, annualRate: 10, years: 15, stepUp: 0 } },
              { label: 'Growth', values: { monthlyInvestment: 10000, annualRate: 12, years: 20, stepUp: 5 } },
              { label: 'Aggressive', values: { monthlyInvestment: 25000, annualRate: 14, years: 18, stepUp: 8 } }
            ]}
          />
          <SliderInput
            label="Monthly SIP"
            tooltip="Amount invested every month"
            hint="₹500 - ₹2L"
            value={monthlyInvestment}
            onChange={setMonthlyInvestment}
            min={500}
            max={200000}
            step={500}
            suffix="₹"
          />
          <SliderInput
            label="Expected Return"
            tooltip="Assumed annualized return"
            hint="1% - 20%"
            value={annualRate}
            onChange={setAnnualRate}
            min={1}
            max={20}
            step={0.1}
            suffix="%"
          />
          <SliderInput
            label="Investment Period"
            tooltip="How long you invest"
            hint="1 - 40 years"
            value={years}
            onChange={setYears}
            min={1}
            max={40}
            step={1}
            suffix="yr"
          />

          <SliderInput
            label="Yearly Step-Up"
            tooltip="Increase SIP every year"
            hint="0% - 30%"
            value={stepUp}
            onChange={setStepUp}
            min={0}
            max={30}
            step={1}
            suffix="%"
          />
        </div>
      </CalculatorLayout>

      <ScenarioSimulator
        title="Scenario Simulator (SIP)"
        fields={scenarioFields}
        baseInputs={{ monthlyInvestment, annualRate, years, stepUp }}
        calculate={calculateScenario}
        onApplyScenario={applyPreset}
      />

      <Card>
        <h2 className="text-lg font-semibold">Goal Bridge</h2>
        <p className="mt-1 text-sm text-slate-600">
          Convert your target amount into required monthly SIP instantly.
        </p>
        <div className="mt-3 space-y-3">
          <SliderInput
            label="Target Amount"
            value={goalAmount}
            onChange={setGoalAmount}
            min={100000}
            max={100000000}
            step={100000}
            suffix="₹"
          />
        </div>
        <p className="mt-3 rounded-lg border border-slate-200 bg-blue-50 p-3 text-sm text-slate-700">
          To reach <strong>{formatCurrency(goalAmount)}</strong> in <strong>{years} years</strong>, you need
          approximately <strong> {formatCurrency(goalPlan.requiredMonthlyInvestment)} / month</strong>.
        </p>
      </Card>

      <ReverseCalculator defaultRate={annualRate} defaultYears={years} />
      <InterestingThings
        calculatorType="sip"
        inputs={{ monthlyInvestment, annualRate, years, stepUp }}
        result={result}
      />
      <StickyResultBar result={result} />
    </div>
  );
}

export default SipPage;
