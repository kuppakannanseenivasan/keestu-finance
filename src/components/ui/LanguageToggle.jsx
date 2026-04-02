import { useAppSettings } from '../../contexts/AppSettingsContext';

function LanguageToggle() {
  const { language, setLanguage, t } = useAppSettings();

  return (
    <select
      value={language}
      onChange={(e) => setLanguage(e.target.value)}
      className="rounded-xl border border-violet-300/35 bg-violet-500/15 px-2.5 py-1.5 text-sm font-medium text-violet-50 shadow-sm outline-none"
      aria-label={t('language')}
    >
      <option value="en">English</option>
      <option value="ta">தமிழ்</option>
    </select>
  );
}

export default LanguageToggle;
