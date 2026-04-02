import GrowthLineChart from './charts/GrowthLineChart';
import PieBreakdownChart from './charts/PieBreakdownChart';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { formatCurrency } from '../lib/format';
import StatCard from './ui/StatCard';
import ResultActions from './ui/ResultActions';
import SmartInsightsEngine from './advanced/SmartInsightsEngine';
import TimelineStoryView from './advanced/TimelineStoryView';
import { buildUserWriteup } from '../lib/advanced';

function ResultPanel({ title, result, insight, lineLabel, calculatorType, inputs }) {
  const { t, language } = useAppSettings();
  const writeup = buildUserWriteup({ calculatorType, inputs, result, language });

  const shareLines = [
    `${t('monthlyResult')}: ${formatCurrency(result.monthlyResult)}`,
    `${t('totalInterest')}: ${formatCurrency(result.totalInterest)}`,
    `${t('totalValue')}: ${formatCurrency(result.totalValue)}`
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label={t('monthlyResult')} value={formatCurrency(result.monthlyResult)} />
        <StatCard
          label={t('totalInterest')}
          value={formatCurrency(result.totalInterest)}
          accent="bg-coral"
        />
        <StatCard label={t('totalValue')} value={formatCurrency(result.totalValue)} accent="bg-mint" />
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
        <p className="text-sm font-semibold text-blue-800">{t('insightTitle')}</p>
        <p className="mt-1 text-sm text-slate-700">{insight}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white/90 p-3">
        <p className="text-sm font-semibold text-slate-900">{t('inputSummaryTitle')}</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-700">{writeup}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white/90 p-3">
          <h3 className="mb-2 text-sm font-semibold text-slate-800">{t('principalVsInterest')}</h3>
          <PieBreakdownChart principal={result.principal} interest={result.totalInterest} />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white/90 p-3">
          <h3 className="mb-2 text-sm font-semibold text-slate-800">{t('growthOverTime')}</h3>
          <GrowthLineChart points={result.timeline} label={lineLabel} />
        </div>
      </div>

      <details className="rounded-xl border border-slate-200 bg-white/90 p-3">
        <summary className="cursor-pointer text-sm font-semibold text-slate-800">
          {t('resultSimpleView')}
        </summary>
        <div className="mt-3 space-y-3">
          <TimelineStoryView points={result.timeline} />
          <SmartInsightsEngine calculatorType={calculatorType} inputs={inputs} result={result} />
        </div>
      </details>

      <ResultActions title={title} lines={shareLines} />
    </div>
  );
}

export default ResultPanel;
