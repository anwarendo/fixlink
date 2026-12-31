'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LanguageSwitcher } from '../../components/language-switcher';
import { useI18n } from '../../components/i18n-provider';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

type CatalogArea = {
  id: string;
  name: string;
  slug: string;
  type: string;
  parentAreaId: string | null;
};

type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

type CatalogMarket = {
  id: string;
  code: string;
  name: string;
  currencyCode: string;
  defaultTimezone: string;
  defaultLocale: string;
  serviceAreas: CatalogArea[];
  categories: CatalogCategory[];
};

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
  const [markets, setMarkets] = useState<CatalogMarket[]>([]);
  const [marketId, setMarketId] = useState('');
  const [serviceAreaId, setServiceAreaId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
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

  useEffect(() => {
    if (authChecking) return;

    let active = true;

    async function loadCatalog() {
      setCatalogLoading(true);
      setCatalogError('');

      try {
        const response = await fetch(`${API}/catalog/markets`);
        if (!response.ok) {
          throw new Error('Could not load available service locations.');
        }

        const data: { markets?: CatalogMarket[] } = await response.json();
        const availableMarkets = data.markets ?? [];

        if (!active) return;

        setMarkets(availableMarkets);

        const firstMarket = availableMarkets[0];
        if (firstMarket) {
          setMarketId(firstMarket.id);
          setCategoryId(firstMarket.categories[0]?.id ?? '');
          const defaultArea =
            firstMarket.serviceAreas.find((area) => area.type === 'CITY') ??
            firstMarket.serviceAreas[0];
          setServiceAreaId(defaultArea?.id ?? '');
        } else {
          setCatalogError('No service markets are currently available.');
        }
      } catch (err) {
        if (active) {
          setCatalogError(
            err instanceof Error ? err.message : 'Unable to load service locations.',
          );
        }
      } finally {
        if (active) setCatalogLoading(false);
      }
    }

    loadCatalog();

    return () => {
      active = false;
    };
  }, [authChecking]);

  const selectedMarket = markets.find((market) => market.id === marketId);
  const availableAreas = selectedMarket?.serviceAreas ?? [];
  const availableCategories = selectedMarket?.categories ?? [];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!marketId || !categoryId || !serviceAreaId) {
      setError('Please select an available market, service area, and repair category.');
      return;
    }

    setLoading(true);

    const payload = {
      marketId,
      categoryId,
      serviceAreaId,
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
            {catalogLoading ? (
              <p className="field-note">Loading available services...</p>
            ) : catalogError ? (
              <p className="form-error" role="alert">{catalogError}</p>
            ) : (
              <>
                <label htmlFor="market">{t("market")}</label>
                <select
                  id="market"
                  value={marketId}
                  onChange={(event) => {
                    const nextMarket = markets.find((market) => market.id === event.target.value);
                    setMarketId(event.target.value);
                    setCategoryId(nextMarket?.categories[0]?.id ?? '');
                    const nextArea =
                      nextMarket?.serviceAreas.find((area) => area.type === 'CITY') ??
                      nextMarket?.serviceAreas[0];
                    setServiceAreaId(nextArea?.id ?? '');
                  }}
                  required
                >
                  {markets.map((market) => (
                    <option key={market.id} value={market.id}>
                      {market.code === 'ET' ? t('ethiopia') : market.name}
                    </option>
                  ))}
                </select>

                <label htmlFor="service-area">{t("serviceAreaField")}</label>
                <select
                  id="service-area"
                  value={serviceAreaId}
                  onChange={(event) => setServiceAreaId(event.target.value)}
                  required
                  disabled={availableAreas.length === 0}
                >
                  {availableAreas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.slug === 'addis-ababa'
                        ? t('addisAbaba')
                        : area.slug === 'ethiopia'
                          ? t('ethiopia')
                          : area.name}
                    </option>
                  ))}
                </select>

                <label htmlFor="category">{t('category')}</label>
                <select
                  id="category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  required
                  disabled={availableCategories.length === 0}
                >
                  {availableCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.slug === 'refrigerator-repair'
                        ? t('refrigerator')
                        : category.slug === 'washing-machine-repair'
                          ? t('washingMachine')
                          : category.name}
                    </option>
                  ))}
                </select>
              </>
            )}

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

            <button
              className="primary-button"
              disabled={loading || catalogLoading || Boolean(catalogError) ||
                !marketId || !serviceAreaId || !categoryId}
            >
              {loading ? t('submittingRequest') : t('submitRequest')}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
