'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LanguageSwitcher } from '../../components/language-switcher';
import { useI18n } from '../../components/i18n-provider';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

const MARKET_ID = '94612bbd-92f0-456c-9bdf-0a1291e76947';
const ADDIS_AREA_ID = '486a8453-f859-40f7-bf41-11b840345359';

const CATEGORIES = [
  { id: '4754c3ef-6f63-4ded-8643-7421df80d097', nameKey: 'refrigerator' as const },
  { id: 'a35a353f-ef3b-4e40-bf1b-3a7bb7ac6e25', nameKey: 'washingMachine' as const },
];

type CreatedRequest = {
  id: string;
  status: string;
};

export default function RequestPage() {
  const router = useRouter();
  const { t } = useI18n();

  const requestStatusKeys = {
    OPEN: 'statusOpen',
    QUOTED: 'statusQuoted',
    ACCEPTED: 'statusAccepted',
    CANCELLED: 'statusCancelled',
    EXPIRED: 'statusExpired',
  } as const;
  const [token, setToken] = useState('');
  const [authChecking, setAuthChecking] = useState(true);
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const [servicePreference, setServicePreference] = useState('CUSTOMER_LOCATION');
  const [description, setDescription] = useState('');
  const [deviceBrand, setDeviceBrand] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<CreatedRequest | null>(null);

  useEffect(() => {
    let active = true;

    async function authenticate() {
      let accessToken = sessionStorage.getItem('fixlink_access_token') || '';

      if (!accessToken) {
        try {
          const response = await fetch(`${API}/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
          });

          if (response.ok) {
            const data = await response.json();
            accessToken = data.accessToken || '';
            if (accessToken) {
              sessionStorage.setItem('fixlink_access_token', accessToken);
            }
          }
        } catch {
          // The redirect below handles an unavailable session.
        }
      }

      if (!active) return;

      if (!accessToken) {
        router.replace('/login');
        return;
      }

      setToken(accessToken);
      setAuthChecking(false);
    }

    authenticate();

    return () => {
      active = false;
    };
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      marketId: MARKET_ID,
      categoryId,
      serviceAreaId: ADDIS_AREA_ID,
      servicePreference,
      description,
      ...(deviceBrand.trim() ? { deviceBrand: deviceBrand.trim() } : {}),
      ...(deviceModel.trim() ? { deviceModel: deviceModel.trim() } : {}),
      ...(servicePreference === 'CUSTOMER_LOCATION'
        ? { customerAddress: customerAddress.trim() }
        : {}),
    };

    try {
      const sendRequest = (accessToken: string) =>
        fetch(`${API}/requests`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          credentials: 'include',
          body: JSON.stringify(payload),
        });

      let response = await sendRequest(token);

      if (response.status === 401) {
        const refreshResponse = await fetch(`${API}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });

        if (!refreshResponse.ok) {
          sessionStorage.removeItem('fixlink_access_token');
          router.replace('/login');
          throw new Error('Your session expired. Please sign in again.');
        }

        const refreshData = await refreshResponse.json();
        const refreshedToken = refreshData.accessToken || '';

        if (!refreshedToken) {
          sessionStorage.removeItem('fixlink_access_token');
          router.replace('/login');
          throw new Error('Your session expired. Please sign in again.');
        }

        sessionStorage.setItem('fixlink_access_token', refreshedToken);
        setToken(refreshedToken);

        response = await sendRequest(refreshedToken);
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Could not submit your request.',
        );
      }

      setCreated({ id: data.id, status: data.status });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to FixLink.');
    } finally {
      setLoading(false);
    }
  }

  if (authChecking) {
    return <main className="request-page"><p>{t('checkingSession')}</p></main>;
  }

  return (
    <main className="request-page">
      <header className="request-header">
        <a className="auth-brand" href="/">FixLink<span>.</span></a>
        <LanguageSwitcher />
        <button
          className="text-button"
          onClick={() => {
            sessionStorage.removeItem('fixlink_access_token');
            router.replace('/login');
          }}
        >
          {t('signOut')}
        </button>
      </header>

      <section className="request-container">
        <p className="eyebrow">{t('repairRequest')}</p>
        <h1>{t('whatNeedsFixing')}</h1>
        <p className="auth-intro">
          {t('requestIntro')}
        </p>

        {created ? (
          <div className="success-panel">
            <div className="success-mark">✓</div>
            <h2>{t('requestSubmitted')}</h2>
            <p>{t('requestOpen')}</p>
            <div className="request-reference">
              <span>{t('requestReference')}</span>
              <strong>{created.id}</strong>
            </div>
            <p className="status-label">
              {t('status')}: {
                created.status in requestStatusKeys
                  ? t(requestStatusKeys[created.status as keyof typeof requestStatusKeys])
                  : created.status
              }
            </p>
            <button className="primary-button" onClick={() => router.push('/')}>
              {t('backHome')}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="app-form request-form">
            <label htmlFor="category">{t('category')}</label>
            <select
              id="category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>{t(category.nameKey)}</option>
              ))}
            </select>

            <div className="form-row">
              <div>
                <label htmlFor="brand">{t('brand')} <span>({t('optional')})</span></label>
                <input
                  id="brand"
                  value={deviceBrand}
                  onChange={(event) => setDeviceBrand(event.target.value)}
                  maxLength={100}
                  placeholder={t('brandPlaceholder')}
                />
              </div>
              <div>
                <label htmlFor="model">{t('model')} <span>({t('optional')})</span></label>
                <input
                  id="model"
                  value={deviceModel}
                  onChange={(event) => setDeviceModel(event.target.value)}
                  maxLength={120}
                  placeholder={t('modelPlaceholder')}
                />
              </div>
            </div>

            <label htmlFor="description">{t('describeProblem')}</label>
            <textarea
              id="description"
              required
              minLength={10}
              maxLength={3000}
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={t('problemPlaceholder')}
            />

            <label htmlFor="service-mode">{t('serviceLocation')}</label>
            <select
              id="service-mode"
              value={servicePreference}
              onChange={(event) => setServicePreference(event.target.value)}
            >
              <option value="CUSTOMER_LOCATION">{t('atMyLocation')}</option>
              <option value="SHOP">{t('atTechnicianShop')}</option>
              <option value="EITHER">{t('eitherOption')}</option>
            </select>

            {servicePreference === 'CUSTOMER_LOCATION' && (
              <>
                <label htmlFor="address">{t('address')}</label>
                <textarea
                  id="address"
                  required
                  rows={2}
                  maxLength={1000}
                  value={customerAddress}
                  onChange={(event) => setCustomerAddress(event.target.value)}
                  placeholder={t('addressPlaceholder')}
                />
                <p className="field-note">
                  {t('addressPrivacy')}
                </p>
              </>
            )}

            <p className="field-note">{t('serviceArea')}</p>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="primary-button" disabled={loading}>
              {loading ? t('submittingRequest') : t('submitRequest')}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
