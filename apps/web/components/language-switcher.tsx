'use client';

import { useI18n } from './i18n-provider';

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();

  return (
    <div className="language-switcher">
      <select
        aria-label="Language"
        value={locale}
        onChange={(event) => setLocale(event.target.value as 'en' | 'am')}
      >
        <option value="en">EN</option>
        <option value="am">አማ</option>
      </select>
    </div>
  );
}
