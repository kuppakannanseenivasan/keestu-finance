import { useAppSettings } from '../../contexts/AppSettingsContext';

function QuickInputPresets({ presets = [], onApply }) {
  const { t } = useAppSettings();
  if (!presets.length) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-blue-50 p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-700">{t('quickPresets')}</p>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onApply(preset.values)}
            className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-violet-100"
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default QuickInputPresets;
