'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LanguageSwitcher } from '../../components/language-switcher';
import { useI18n } from '../../components/i18n-provider';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useI18n();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone: phone || undefined,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join('. ')
          : data.message;
        throw new Error(message || 'Registration failed. Please try again.');
      }

      if (!data.accessToken) {
        throw new Error('The server did not return an access token.');
      }

      sessionStorage.setItem('fixlink_access_token', data.accessToken);
      router.push('/dashboard');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to connect to FixLink.',
      );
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
        <p className="eyebrow">JOIN FIXLINK</p>
        <h1>{t('registerTitle')}</h1>
        <p className="auth-intro">{t('registerIntro')}</p>

        <form onSubmit={submit} className="app-form">
          <label htmlFor="firstName">{t('firstName')}</label>
          <input
            id="firstName"
            type="text"
            autoComplete="given-name"
            maxLength={100}
            required
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />

          <label htmlFor="lastName">{t('lastName')}</label>
          <input
            id="lastName"
            type="text"
            autoComplete="family-name"
            maxLength={100}
            required
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
          />

          <label htmlFor="email">{t('email')}</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            maxLength={320}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />

          <label htmlFor="phone">
            {t('phone')} <span>({t('phoneOptional')})</span>
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />

          <label htmlFor="password">{t('password')}</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <p className="auth-intro">Use at least 12 characters.</p>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="primary-button" disabled={loading}>
            {loading ? t('creatingAccount') : t('createAccount')}
          </button>
        </form>

        <p className="back-link">
          {t('alreadyHaveAccount')} <a href="/login"> {t('signIn')}</a>
        </p>
        <a className="back-link" href="/">{t('backToFixLink')}</a>
      </section>
    </main>
  );
}
