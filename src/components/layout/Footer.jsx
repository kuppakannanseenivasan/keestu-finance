import { useAppSettings } from '../../contexts/AppSettingsContext';

function Footer() {
  const { t } = useAppSettings();

  return (
    <footer className="mt-8 border-t border-slate-200/80 bg-white/80 py-6 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 text-xs text-slate-600 sm:px-6 lg:px-8">
        <p>{t('disclaimer')}</p>
        <p>{t('footerHelper')}</p>
      </div>
    </footer>
  );
}

export default Footer;
