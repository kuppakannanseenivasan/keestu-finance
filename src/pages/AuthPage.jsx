import { useAuth } from '../contexts/AuthContext';
import { useAppSettings } from '../contexts/AppSettingsContext';
import SignInBenefits from '../components/SignInBenefits';

function AuthPage() {
  const { t } = useAppSettings();
  const { signInWithGoogle, error, isFirebaseConfigured } = useAuth();

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-4xl items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{t('secureAccess')}</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">{t('signInTitle')}</h1>
        <p className="mt-2 text-sm text-slate-600">{t('signInSubtitle')}</p>

        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={!isFirebaseConfigured}
          className="mt-5 w-full rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {t('continueWithGoogle')}
        </button>

        {!isFirebaseConfigured && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            {t('firebaseNotConfigured')}
            <div className="mt-1 font-mono">
              VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        <SignInBenefits />
      </div>
    </div>
  );
}

export default AuthPage;
