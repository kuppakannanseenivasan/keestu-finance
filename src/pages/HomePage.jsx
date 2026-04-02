import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Card from '../components/ui/Card';
import SliderInput from '../components/ui/SliderInput';
import { calculateGoalSIP } from '../lib/calculations';
import { formatCurrency } from '../lib/format';
import { useAppSettings } from '../contexts/AppSettingsContext';
import SmartFinanceInsights from '../components/SmartFinanceInsights';
import { useBookNavigation } from '../contexts/BookNavigationContext';

function HomePage() {
  const { t } = useAppSettings();
  const { navigateWithTurns } = useBookNavigation();
  const [searchParams] = useSearchParams();

  const [targetAmount, setTargetAmount] = useState(() => Number(searchParams.get('target')) || 10000000);
  const [goalYears, setGoalYears] = useState(() => Number(searchParams.get('goalYears')) || 15);
  const [goalRate, setGoalRate] = useState(() => Number(searchParams.get('goalRate')) || 12);
  const [existingCorpus, setExistingCorpus] = useState(() => Number(searchParams.get('existingCorpus')) || 0);

  const goalResult = useMemo(
    () =>
      calculateGoalSIP({
        targetAmount,
        years: goalYears,
        annualRate: goalRate,
        existingCorpus
      }),
    [targetAmount, goalYears, goalRate, existingCorpus]
  );

  useEffect(() => {
    const section = searchParams.get('section');
    if (!section) {
      return;
    }

    requestAnimationFrame(() => {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [searchParams]);

  const chapters = [
    { title: 'Loan Planning', to: '/calculators/emi', turns: 2, subtitle: 'EMI & interest map' },
    { title: 'SIP Wealth', to: '/calculators/sip', turns: 3, subtitle: 'Monthly investing path' },
    { title: 'Compound Growth', to: '/calculators/compound', turns: 4, subtitle: 'Lumpsum projection' },
    { title: 'Goal Blueprint', to: '/?section=goal-calculator', turns: 5, subtitle: 'Target-based planning' },
    { title: 'Smart Insights', to: '/?section=smart-insights', turns: 6, subtitle: 'Rules and freedom timeline' }
  ];

  return (
    <div className="space-y-10 rounded-[30px] border border-slate-200/80 bg-white/70 p-4 text-slate-900 backdrop-blur sm:p-6">
      <section className="relative overflow-hidden rounded-[30px] border border-slate-200 bg-white px-5 py-6 shadow-[0_28px_72px_-36px_rgba(15,23,42,0.28)] sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-16 -top-12 h-52 w-52 rounded-full bg-violet-200/45 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-0 h-48 w-56 rounded-full bg-sky-200/45 blur-3xl" />
        <div className="relative grid gap-7 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-violet-700">
              Workshops Style Finance Lab
            </p>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">{t('heroSubtitle')}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1">{t('loanTools')}</span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1">{t('investmentTools')}</span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1">Smart Insights</span>
            </div>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-slate-800">Workshop Index</p>
              <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Click to Open
              </span>
            </div>
            <div className="space-y-2.5">
              {chapters.map((chapter, index) => (
                <button
                  key={chapter.title}
                  type="button"
                  onClick={() => navigateWithTurns(chapter.to, chapter.turns)}
                  className="group flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-[0_14px_30px_-20px_rgba(76,29,149,0.45)]"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">{chapter.title}</p>
                    <p className="text-xs text-slate-500">{chapter.subtitle}</p>
                  </div>
                  <span className="text-violet-600 transition group-hover:translate-x-0.5">→</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Explore Tracks</h2>
        <div className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0 md:[grid-template-columns:repeat(3,minmax(0,1fr))]">
          <button
            type="button"
            onClick={() => navigateWithTurns('/calculators/emi', 2)}
            className="min-w-[290px] snap-start rounded-[24px] border border-slate-200 bg-white p-5 text-left shadow-[0_20px_48px_-34px_rgba(15,23,42,0.34)] transition hover:-translate-y-0.5 hover:border-violet-200 md:min-w-0"
          >
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Track 01</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Loan Studio</h3>
            <p className="mt-2 text-sm text-slate-600">EMI simulation, repayment path, and interest optimization.</p>
          </button>
          <button
            type="button"
            onClick={() => navigateWithTurns('/calculators/sip', 3)}
            className="min-w-[290px] snap-start rounded-[24px] border border-slate-200 bg-white p-5 text-left shadow-[0_20px_48px_-34px_rgba(15,23,42,0.34)] transition hover:-translate-y-0.5 hover:border-violet-200 md:min-w-0"
          >
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Track 02</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Investment Studio</h3>
            <p className="mt-2 text-sm text-slate-600">SIP growth planning, goal bridge, and scenario comparisons.</p>
          </button>
          <button
            type="button"
            onClick={() => navigateWithTurns('/?section=smart-insights', 6)}
            className="min-w-[290px] snap-start rounded-[24px] border border-slate-200 bg-white p-5 text-left shadow-[0_20px_48px_-34px_rgba(15,23,42,0.34)] transition hover:-translate-y-0.5 hover:border-violet-200 md:min-w-0"
          >
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Track 03</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Insights Studio</h3>
            <p className="mt-2 text-sm text-slate-600">Rule engines, inflation impact, and smarter money decisions.</p>
          </button>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">{t('featured')}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => navigateWithTurns('/calculators/emi', 2)}
            className="rounded-[24px] border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-5 text-left transition hover:border-violet-200"
          >
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">Featured</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">EMI Calculator</h3>
            <p className="mt-2 text-sm text-slate-600">Understand monthly outflow and total interest cost.</p>
          </button>
          <button
            type="button"
            onClick={() => navigateWithTurns('/calculators/sip', 3)}
            className="rounded-[24px] border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-5 text-left transition hover:border-violet-200"
          >
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">Featured</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">SIP Calculator</h3>
            <p className="mt-2 text-sm text-slate-600">See wealth creation from consistent monthly investing.</p>
          </button>
          <button
            type="button"
            onClick={() => navigateWithTurns('/calculators/compound', 4)}
            className="rounded-[24px] border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-5 text-left transition hover:border-violet-200"
          >
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">Featured</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Compound Calculator</h3>
            <p className="mt-2 text-sm text-slate-600">Visualize long-term growth with compounding assumptions.</p>
          </button>
        </div>
      </section>

      <Card id="goal-calculator" className="border-violet-200 bg-gradient-to-br from-violet-50 via-white to-sky-50">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">Financial Goal Calculator</h2>
        <p className="mb-3 mt-1 text-sm text-slate-600">
          Set a target like ₹1 crore and get the monthly investment needed.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          <SliderInput
            label="Target Amount"
            value={targetAmount}
            onChange={setTargetAmount}
            min={100000}
            max={50000000}
            step={100000}
            suffix="₹"
          />
          <SliderInput
            label="Time Period"
            value={goalYears}
            onChange={setGoalYears}
            min={1}
            max={40}
            step={1}
            suffix="yr"
          />
          <SliderInput
            label="Expected Return"
            value={goalRate}
            onChange={setGoalRate}
            min={1}
            max={20}
            step={0.1}
            suffix="%"
          />
          <SliderInput
            label="Existing Corpus"
            value={existingCorpus}
            onChange={setExistingCorpus}
            min={0}
            max={50000000}
            step={50000}
            suffix="₹"
          />
        </div>
        <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
          <p>
            Required Monthly Investment:{' '}
            <strong>{formatCurrency(goalResult.requiredMonthlyInvestment)}</strong>
          </p>
          <p className="mt-1">
            If you invest {formatCurrency(goalResult.requiredMonthlyInvestment)} / month, you can target{' '}
            {formatCurrency(targetAmount)} in {goalYears} years.
          </p>
        </div>
      </Card>

      <div id="smart-insights">
        <SmartFinanceInsights />
      </div>

      <section className="space-y-2">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Beginner Learning Section</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-slate-200 bg-white">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Lesson 01</p>
            <h3 className="mt-1 font-semibold text-slate-900">How EMI Works</h3>
            <p className="mt-1 text-sm text-slate-600">
              Learn the role of principal, rate, and tenure in your monthly payment.
            </p>
          </Card>
          <Card className="border-slate-200 bg-white">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Lesson 02</p>
            <h3 className="mt-1 font-semibold text-slate-900">SIP vs Lump Sum</h3>
            <p className="mt-1 text-sm text-slate-600">
              Understand when monthly investing is better than one-time investing.
            </p>
          </Card>
          <Card className="border-slate-200 bg-white">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Lesson 03</p>
            <h3 className="mt-1 font-semibold text-slate-900">Inflation and Real Return</h3>
            <p className="mt-1 text-sm text-slate-600">
              Learn why nominal returns can be misleading without inflation adjustment.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
