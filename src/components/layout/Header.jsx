import { useLocation } from 'react-router-dom';
import { useAppSettings } from '../../contexts/AppSettingsContext';
import LanguageToggle from '../ui/LanguageToggle';
import { useBookNavigation } from '../../contexts/BookNavigationContext';

const navLinkClass = (isActive) =>
  `rounded-full px-3.5 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-violet-500/35 text-violet-50 shadow-[inset_0_0_0_1px_rgba(196,181,253,0.5)]'
      : 'text-violet-100/85 hover:bg-violet-500/20 hover:text-white'
  }`;

function Header() {
  const { t } = useAppSettings();
  const { navigateWithTurns } = useBookNavigation();
  const location = useLocation();
  const isOwner = false;

  const navItems = [
    { label: t('navHome'), to: '/', turns: 1 },
    { label: t('navEMI'), to: '/calculators/emi', turns: 2 },
    { label: t('navSIP'), to: '/calculators/sip', turns: 3 },
    { label: t('navCompound'), to: '/calculators/compound', turns: 4 }
  ];

  const adminNavItems = [
    { label: t('navUsers'), to: '/admin/users', turns: 2 },
    { label: t('navAnalytics'), to: '/admin/analytics', turns: 2 }
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-violet-300/25 bg-[rgba(31,22,66,0.9)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-gradient-to-r from-violet-500 to-indigo-400 px-3 py-1 text-xs font-bold uppercase text-white shadow">
            Keestu
          </span>
          <span className="text-sm font-extrabold text-violet-50 sm:text-base">{t('appName')}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex flex-wrap items-center gap-1 rounded-full border border-violet-300/30 bg-violet-500/10 p-1">
            {navItems.map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => navigateWithTurns(item.to, item.turns)}
                className={navLinkClass(location.pathname === item.to)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          {isOwner && (
            <nav className="flex flex-wrap items-center gap-1 rounded-full border border-violet-300/30 bg-violet-500/10 p-1">
              {adminNavItems.map((item) => (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => navigateWithTurns(item.to, item.turns)}
                  className={navLinkClass(location.pathname === item.to)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}

export default Header;
