'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  translate,
  type Locale,
  type TranslationKey,
} from '../../../packages/shared/src/i18n';

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('fixlink_locale');

      if (saved === 'en' || saved === 'am') {
        setLocale(saved);
      }
    } catch {
      // English remains available if storage is unavailable.
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem('fixlink_locale', locale);
    } catch {
      // Language switching still works for this session.
    }

    document.documentElement.lang = locale;
    document.documentElement.dir = 'ltr';
    document.documentElement.dataset.locale = locale;
    document.documentElement.dataset.localeReady = 'true';
  }, [locale, ready]);

  const changeLocale = (nextLocale: Locale) => {
    try {
      localStorage.setItem('fixlink_locale', nextLocale);
    } catch {
      // Language switching still works for this session.
    }

    setLocale(nextLocale);
  };

  const value: I18nContextValue = {
    locale,
    setLocale: changeLocale,
    t: (key) => translate(locale, key),
  };

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error('useI18n must be used inside I18nProvider');
  }

  return context;
}
