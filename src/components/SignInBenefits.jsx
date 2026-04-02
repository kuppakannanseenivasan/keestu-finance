import { useAppSettings } from '../contexts/AppSettingsContext';

function SignInBenefits() {
  const { t } = useAppSettings();

  return (
    <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50/70 p-4">
      <p className="text-sm font-bold text-violet-800">{t('whySignInTitle')}</p>
      <p className="mt-1 text-xs text-violet-700">{t('whySignInSubtitle')}</p>
      <ul className="mt-3 space-y-2 text-xs text-slate-700">
        <li>• {t('whySignInBenefit1')}</li>
        <li>• {t('whySignInBenefit2')}</li>
        <li>• {t('whySignInBenefit3')}</li>
      </ul>
    </div>
  );
}

export default SignInBenefits;
