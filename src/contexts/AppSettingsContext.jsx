import { createContext, useContext, useMemo, useState } from 'react';
import { dictionary } from '../data/content';

const AppSettingsContext = createContext(null);

export function AppSettingsProvider({ children }) {
  const [language, setLanguage] = useState('en');

  const t = useMemo(() => {
    return (key) => dictionary[language]?.[key] ?? dictionary.en[key] ?? key;
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t
    }),
    [language, t]
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings() {
  const context = useContext(AppSettingsContext);
  if (!context) {
    throw new Error('useAppSettings must be used inside AppSettingsProvider');
  }
  return context;
}
