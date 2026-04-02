import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CalculatorLayout from '../components/layout/CalculatorLayout';
import SliderInput from '../components/ui/SliderInput';
import { calculateEMI } from '../lib/calculations';
import { calculatorCopy } from '../data/content';
import ResultPanel from '../components/ResultPanel';
import ScenarioSimulator from '../components/advanced/ScenarioSimulator';
import QuickInputPresets from '../components/advanced/QuickInputPresets';
import StickyResultBar from '../components/advanced/StickyResultBar';
import InterestingThings from '../components/InterestingThings';
import EmiPowerTools from '../components/advanced/EmiPowerTools';
import { formatCurrency } from '../lib/format';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { useHistoryTracker } from '../hooks/useHistoryTracker';

function EmiPage() {
  const { t } = useAppSettings();
  const [searchParams] = useSearchParams();
  const [principal, setPrincipal] = useState(() => Number(searchParams.get('principal')) || 2000000);
  const [annualRate, setAnnualRate] = useState(() => Number(searchParams.get('rate')) || 8.6);
  const [years, setYears] = useState(() => Number(searchParams.get('years')) || 20);
  const [processingFee, setProcessingFee] = useState(() => Number(searchParams.get('fee')) || 0.5);
  const [extraMonthlyPayment, setExtraMonthlyPayment] = useState(
    () => Number(searchParams.get('extraMonthly')) || 0
  );
  const [annualPrepayment, setAnnualPrepayment] = useState(
    () => Number(searchParams.get('annualPrepay')) || 0
  );

  const baselineRawResult = useMemo(
    () => calculateEMI({ principal, annualRate, years }),
    [principal, annualRate, years]
  );

  const rawResult = useMemo(
    () => calculateEMI({ principal, annualRate, years, extraMonthlyPayment, annualPrepayment }),
    [principal, annualRate, years, extraMonthlyPayment, annualPrepayment]
  );

  const applyFee = (base) => {
    const fee = (principal * processingFee) / 100;
    return {
      ...base,
      totalValue: base.totalValue + fee,
      totalInterest: base.totalInterest + fee
    };
  };

  const result = useMemo(() => applyFee(rawResult), [principal, processingFee, rawResult]);
  const baselineResult = useMemo(
    () => applyFee(baselineRawResult),
    [principal, processingFee, baselineRawResult]
  );

  const yearsSaved = Math.max(0, baselineResult.months / 12 - result.months / 12);
  const interestSaved = Math.max(0, baselineResult.totalInterest - result.totalInterest);

  const insight =
    extraMonthlyPayment > 0 || annualPrepayment > 0
      ? t('emiInsightPrepay')
          .replace('{saved}', formatCurrency(interestSaved))
          .replace('{years}', yearsSaved.toFixed(1))
      : t('emiInsightDefault').replace(
          '{percent}',
          String(Math.round((result.totalInterest / result.totalValue) * 100))
        );

  const applyPreset = (preset) => {
    setPrincipal(preset.principal ?? principal);
    setAnnualRate(preset.annualRate ?? annualRate);
    setYears(preset.years ?? years);
    setProcessingFee(preset.processingFee ?? processingFee);
    setExtraMonthlyPayment(preset.extraMonthlyPayment ?? extraMonthlyPayment);
    setAnnualPrepayment(preset.annualPrepayment ?? annualPrepayment);
  };

  const scenarioFields = [
    { key: 'principal', label: t('loanAmount'), min: 50000, max: 50000000, step: 50000, suffix: '₹' },
    { key: 'annualRate', label: t('interestRate'), min: 1, max: 20, step: 0.1, suffix: '%' },
    { key: 'years', label: t('tenure'), min: 1, max: 30, step: 1, suffix: 'yr' },
    { key: 'processingFee', label: t('processingFee'), min: 0, max: 3, step: 0.1, suffix: '%' },
    { key: 'extraMonthlyPayment', label: t('extraMonthlyPayment'), min: 0, max: 100000, step: 500, suffix: '₹' },
    { key: 'annualPrepayment', label: t('annualPrepayment'), min: 0, max: 1000000, step: 5000, suffix: '₹' }
  ];

  const calculateScenario = (inputs) => {
    const base = calculateEMI({
      principal: inputs.principal,
      annualRate: inputs.annualRate,
      years: inputs.years,
      extraMonthlyPayment: inputs.extraMonthlyPayment,
      annualPrepayment: inputs.annualPrepayment
    });
    const fee = ((inputs.principal || 0) * (inputs.processingFee || 0)) / 100;
    return {
      ...base,
      totalValue: base.totalValue + fee,
      totalInterest: base.totalInterest + fee
    };
  };

  useHistoryTracker({
    calculatorType: 'emi',
    inputs: {
      principal,
      annualRate,
      years,
      processingFee,
      extraMonthlyPayment,
      annualPrepayment
    },
    result
  });

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <CalculatorLayout
        title={t('emiTitle') || calculatorCopy.emi.title}
        description={t('emiDescription') || calculatorCopy.emi.description}
        sideContent={
          <ResultPanel
            title={t('emiTitle')}
            result={result}
            insight={insight}
            lineLabel={t('outstandingLoan')}
            calculatorType="emi"
            inputs={{ principal, annualRate, years, processingFee, extraMonthlyPayment, annualPrepayment }}
          />
        }
      >
        <div className="space-y-4">
          <QuickInputPresets
            onApply={applyPreset}
            presets={[
              {
                label: t('presetStarterLoan'),
                values: { principal: 750000, annualRate: 9.2, years: 10, processingFee: 0.5 }
              },
              { label: t('presetHomeLoan'), values: { principal: 3500000, annualRate: 8.4, years: 20, processingFee: 0.4 } },
              {
                label: t('presetFastRepay'),
                values: {
                  principal: 2000000,
                  annualRate: 8.6,
                  years: 8,
                  processingFee: 0.2,
                  extraMonthlyPayment: 5000,
                  annualPrepayment: 50000
                }
              }
            ]}
          />
          <SliderInput
            label={t('loanAmount')}
            tooltip={t('loanAmountTooltip')}
            hint={t('loanAmountHint')}
            value={principal}
            onChange={setPrincipal}
            min={50000}
            max={50000000}
            step={50000}
            suffix="₹"
          />
          <SliderInput
            label={t('interestRate')}
            tooltip={t('interestRateTooltip')}
            hint={t('interestRateHint')}
            value={annualRate}
            onChange={setAnnualRate}
            min={1}
            max={20}
            step={0.1}
            suffix="%"
          />
          <SliderInput
            label={t('tenure')}
            tooltip={t('tenureTooltip')}
            hint={t('tenureHint')}
            value={years}
            onChange={setYears}
            min={1}
            max={30}
            step={1}
            suffix="yr"
          />

          <SliderInput
            label={t('processingFee')}
            tooltip={t('processingFeeTooltip')}
            hint={t('processingFeeHint')}
            value={processingFee}
            onChange={setProcessingFee}
            min={0}
            max={3}
            step={0.1}
            suffix="%"
          />
        </div>
      </CalculatorLayout>

      <ScenarioSimulator
        title={t('scenarioSimulatorEmi')}
        fields={scenarioFields}
        baseInputs={{ principal, annualRate, years, processingFee, extraMonthlyPayment, annualPrepayment }}
        calculate={calculateScenario}
        onApplyScenario={applyPreset}
      />
      <EmiPowerTools
        processingFee={processingFee}
        result={rawResult}
        baselineResult={baselineRawResult}
        extraMonthlyPayment={extraMonthlyPayment}
        annualPrepayment={annualPrepayment}
        onChangeExtraMonthlyPayment={setExtraMonthlyPayment}
        onChangeAnnualPrepayment={setAnnualPrepayment}
      />
      <InterestingThings
        calculatorType="emi"
        inputs={{ principal, annualRate, years, processingFee, extraMonthlyPayment, annualPrepayment }}
        result={rawResult}
      />
      <StickyResultBar result={result} />
    </div>
  );
}

export default EmiPage;
