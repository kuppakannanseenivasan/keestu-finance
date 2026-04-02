import { useAppSettings } from '../../contexts/AppSettingsContext';

function ModeToggle() {
  const { mode, setMode, t } = useAppSettings();

  return (
    <div className="inline-flex rounded-full border border-slate-300 bg-white p-1 text-xs">
      <button
        type="button"
        onClick={() => setMode('beginner')}
        className={`rounded-full px-3 py-1.5 transition ${
          mode === 'beginner'
            ? 'bg-brand-600 text-white'
            : 'text-slate-600 hover:bg-slate-100'
        }`}
      >
        {t('beginnerMode')}
      </button>
      <button
        type="button"
        onClick={() => setMode('pro')}
        className={`rounded-full px-3 py-1.5 transition ${
          mode === 'pro'
            ? 'bg-brand-600 text-white'
            : 'text-slate-600 hover:bg-slate-100'
        }`}
      >
        {t('proMode')}
      </button>
    </div>
  );
}

export default ModeToggle;
