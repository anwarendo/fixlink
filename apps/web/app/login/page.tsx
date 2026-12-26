'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LanguageSwitcher } from '../../components/language-switcher';
import { useI18n } from '../../components/i18n-provider';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

export default function LoginPage() {
  const router = useRouter();
  const { t } = useI18n();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed. Check your details.');
      }

      if (!data.accessToken) {
        throw new Error('The server did not return an access token.');
      }

      sessionStorage.setItem('fixlink_access_token', data.accessToken);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to FixLink.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-topbar">
        <a className="auth-brand" href="/">FixLink<span>.</span></a>
        <LanguageSwitcher />
      </div>

      <section className="auth-card">
        <p className="eyebrow">{t('welcomeBack')}</p>
        <h1>{t('signInTitle')}</h1>
        <p className="auth-intro">{t('signInIntro')}</p>

        <form onSubmit={submit} className="app-form">
          <label htmlFor="email">{t('email')}</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />

          <label htmlFor="password">{t('password')}</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Your password"
          />

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="primary-button" disabled={loading}>
            {loading ? t('signingIn') : t('signIn')}
          </button>
        </form>

        <a className="back-link" href="/">{t('backToFixLink')}</a>
      </section>
    </main>
  );
}
