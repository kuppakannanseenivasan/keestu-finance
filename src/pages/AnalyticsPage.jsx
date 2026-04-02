import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getAnalyticsSummary } from '../lib/admin';
import { useAppSettings } from '../contexts/AppSettingsContext';

function PeriodTopTable({ title, rows }) {
  const { t } = useAppSettings();
  return (
    <div className="rounded-2xl border border-violet-200 bg-white p-4">
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <div className="mt-3 space-y-2">
        {rows.length === 0 ? (
          <p className="text-sm text-slate-500">{t('noPageViewsData')}</p>
        ) : (
          rows.map((row) => (
            <div key={row.path} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
              <span className="font-medium text-slate-700">{row.path}</span>
              <span className="font-bold text-slate-900">{row.views}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function AnalyticsPage() {
  const { isOwner } = useAuth();
  const { t } = useAppSettings();
  const [summary, setSummary] = useState({
    usersCount: 0,
    dayViews: 0,
    monthViews: 0,
    yearViews: 0,
    topDayPages: [],
    topMonthPages: [],
    topYearPages: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');
      const next = await getAnalyticsSummary();
      setSummary(next);
    } catch (err) {
      setError(err?.message || t('failedLoadAnalytics'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [t]);

  if (!isOwner) {
    return (
      <section className="rounded-3xl border border-rose-200 bg-rose-50 p-6">
        <h1 className="text-2xl font-extrabold text-rose-800">{t('accessRestricted')}</h1>
        <p className="mt-2 text-sm text-rose-700">{t('ownerOnlyAnalytics')}</p>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-3xl border border-violet-200 bg-white/85 p-6 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">{t('adminLabel')}</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">{t('analyticsTitle')}</h1>
          <p className="mt-2 text-sm text-slate-600">{t('analyticsSubtitle')}</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="rounded-xl border border-violet-300 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
        >
          {t('refresh')}
        </button>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t('usersUtilized')}</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{summary.usersCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t('pageViewsToday')}</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{summary.dayViews}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t('pageViewsMonth')}</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{summary.monthViews}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t('pageViewsYear')}</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{summary.yearViews}</p>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <PeriodTopTable title={t('topPagesToday')} rows={summary.topDayPages} />
        <PeriodTopTable title={t('topPagesMonth')} rows={summary.topMonthPages} />
        <PeriodTopTable title={t('topPagesYear')} rows={summary.topYearPages} />
      </div>

      {loading && <p className="text-sm text-slate-500">{t('loadingAnalytics')}</p>}
    </section>
  );
}

export default AnalyticsPage;
