import { useAppSettings } from '../../contexts/AppSettingsContext';

function ThemeToggle() {
  const { t } = useAppSettings();

  return (
    <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600">
      {t('lightMode')}
    </span>
  );
}

export default ThemeToggle;
