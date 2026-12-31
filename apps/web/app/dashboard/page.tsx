'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LanguageSwitcher } from '../../components/language-switcher';
import { useI18n } from '../../components/i18n-provider';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

type RepairRequest = {
  id: string;
  categoryId: string;
  categoryName: string;
  servicePreference: string;
  deviceBrand: string | null;
  deviceModel: string | null;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type Quote = {
  id: string;
  priceMinor: number;
  currencyCode: string;
  scope: string;
  estimatedCompletionHours: number;
  serviceMode: string;
  diagnosticRequired: boolean;
  diagnosticFeeMinor: number | null;
  diagnosticFeeCredited: boolean;
  partsArrangement: string;
  terms: string | null;
  warranty: string | null;
  status: string;
  createdAt: string;
  technician: {
    businessName: string | null;
    firstName: string | null;
    lastName: string | null;
  };
};

type Booking = {
  booking: {
    id: string;
    status: string;
    acceptedAt: string;
    createdAt: string;
    updatedAt: string;
  };
  request: {
    id: string;
    description: string;
    deviceBrand: string | null;
    deviceModel: string | null;
    servicePreference: string;
    status: string;
    createdAt: string;
  };
  quote: {
    id: string;
    priceMinor: number;
    currencyCode: string;
    scope: string;
    estimatedCompletionHours: number;
    serviceMode: string;
    diagnosticRequired: boolean;
    diagnosticFeeMinor: number | null;
    diagnosticFeeCredited: boolean;
    partsArrangement: string;
    terms: string | null;
    warranty: string | null;
  };
  technician: {
    businessName: string | null;
    firstName: string | null;
    lastName: string | null;
  };
  category: {
    name: string;
  } | null;
};

type ApiResult<T> = {
  response: Response;
  data: T;
};

export default function DashboardPage() {
  const router = useRouter();
  const { t, locale } = useI18n();

  const [token, setToken] = useState('');
  const [authChecking, setAuthChecking] = useState(true);
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [quotes, setQuotes] = useState<Record<string, Quote[]>>({});
  const [expandedRequest, setExpandedRequest] = useState('');
  const [loadingQuotes, setLoadingQuotes] = useState('');
  const [acceptingQuote, setAcceptingQuote] = useState('');
  const [confirmingBooking, setConfirmingBooking] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshToken = useCallback(async () => {
    const response = await fetch(`${API}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      sessionStorage.removeItem('fixlink_access_token');
      router.replace('/login');
      throw new Error(t('sessionExpired'));
    }

    const data = await response.json();
    const refreshedToken = data.accessToken || '';

    if (!refreshedToken) {
      sessionStorage.removeItem('fixlink_access_token');
      router.replace('/login');
      throw new Error(t('sessionExpired'));
    }

    sessionStorage.setItem('fixlink_access_token', refreshedToken);
    setToken(refreshedToken);
    return refreshedToken as string;
  }, [router, t]);

  const apiRequest = useCallback(async <T,>(
    path: string,
    accessToken: string,
    init: RequestInit = {},
  ): Promise<ApiResult<T>> => {
    const send = (currentToken: string) =>
      fetch(`${API}${path}`, {
        ...init,
        credentials: 'include',
        headers: {
          ...(init.body ? { 'Content-Type': 'application/json' } : {}),
          ...init.headers,
          Authorization: `Bearer ${currentToken}`,
        },
      });

    let response = await send(accessToken);

    if (response.status === 401) {
      const refreshedToken = await refreshToken();
      response = await send(refreshedToken);
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message || t('somethingWentWrong');

      throw new Error(message);
    }

    return { response, data: data as T };
  }, [refreshToken, t]);

  const loadDashboard = useCallback(async (accessToken: string) => {
    const [requestResult, bookingResult] = await Promise.all([
      apiRequest<RepairRequest[]>('/requests/mine', accessToken),
      apiRequest<Booking[]>('/bookings/mine', accessToken),
    ]);

    setRequests(requestResult.data);
    setBookings(bookingResult.data);
  }, [apiRequest]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        let accessToken = sessionStorage.getItem('fixlink_access_token') || '';

        if (!accessToken) {
          accessToken = await refreshToken();
        }

        if (!active) return;

        setToken(accessToken);
        await loadDashboard(accessToken);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : t('somethingWentWrong'));
        }
      } finally {
        if (active) {
          setAuthChecking(false);
          setLoading(false);
        }
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [loadDashboard, refreshToken, t]);

  async function toggleQuotes(request: RepairRequest) {
    if (expandedRequest === request.id) {
      setExpandedRequest('');
      return;
    }

    setExpandedRequest(request.id);

    if (quotes[request.id]) return;

    setLoadingQuotes(request.id);

    try {
      const result = await apiRequest<Quote[]>(
        `/requests/${request.id}/quotes`,
        token,
      );

      setQuotes((current) => ({
        ...current,
        [request.id]: result.data,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('somethingWentWrong'));
    } finally {
      setLoadingQuotes('');
    }
  }

  async function acceptQuote(quoteId: string, requestId: string) {
    setAcceptingQuote(quoteId);
    setError('');

    try {
      await apiRequest(
        `/quotes/${quoteId}/accept`,
        token,
        { method: 'POST' },
      );

      setQuotes((current) => ({
        ...current,
        [requestId]: (current[requestId] || []).map((quote) =>
          quote.id === quoteId
            ? { ...quote, status: 'ACCEPTED' }
            : quote.status === 'SUBMITTED'
              ? { ...quote, status: 'NOT_SELECTED' }
              : quote,
        ),
      }));

      await loadDashboard(
        sessionStorage.getItem('fixlink_access_token') || token,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('somethingWentWrong'));
    } finally {
      setAcceptingQuote('');
    }
  }

  async function confirmBooking(bookingId: string) {
    setConfirmingBooking(bookingId);
    setError('');

    try {
      await apiRequest(
        `/bookings/${bookingId}/confirm`,
        token,
        { method: 'PATCH' },
      );

      await loadDashboard(
        sessionStorage.getItem('fixlink_access_token') || token,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('somethingWentWrong'));
    } finally {
      setConfirmingBooking('');
    }
  }

  function signOut() {
    sessionStorage.removeItem('fixlink_access_token');
    router.replace('/login');
  }

  function statusLabel(status: string) {
    const keys: Record<string, string> = {
      OPEN: 'statusOpen',
      QUOTED: 'statusQuoted',
      ACCEPTED: 'statusAccepted',
      CANCELLED: 'statusCancelled',
      EXPIRED: 'statusExpired',
      IN_PROGRESS: 'statusInProgress',
      AWAITING_PARTS: 'statusAwaitingParts',
      COMPLETED: 'statusCompleted',
      CONFIRMED: 'statusConfirmed',
      DISPUTED: 'statusDisputed',
      SUBMITTED: 'statusSubmitted',
      NOT_SELECTED: 'statusNotSelected',
      WITHDRAWN: 'statusWithdrawn',
    };

    const key = keys[status];
    return key ? t(key as never) : status.replaceAll('_', ' ');
  }

  function technicianName(technician: Quote['technician']) {
    return technician.businessName ||
      [technician.firstName, technician.lastName].filter(Boolean).join(' ') ||
      t('technician');
  }

  function formatPrice(amount: number, currency: string) {
    try {
      return new Intl.NumberFormat(locale === 'am' ? 'am-ET' : 'en-ET', {
        style: 'currency',
        currency,
      }).format(amount / 100);
    } catch {
      return `${(amount / 100).toFixed(2)} ${currency}`;
    }
  }

  function formatDate(value: string) {
    return new Intl.DateTimeFormat(locale === 'am' ? 'am-ET' : 'en-ET', {
      dateStyle: 'medium',
    }).format(new Date(value));
  }

  const activeBookings = bookings.filter(
    (item) => !['CONFIRMED', 'CANCELLED', 'DISPUTED'].includes(item.booking.status),
  ).length;

  const completedBookings = bookings.filter(
    (item) => ['COMPLETED', 'CONFIRMED'].includes(item.booking.status),
  ).length;

  const requestsAwaitingQuotes = requests.filter(
    (item) => ['OPEN', 'QUOTED'].includes(item.status),
  ).length;

  if (authChecking || loading) {
    return (
      <main className="request-page">
        <p>{t('checkingSession')}</p>
      </main>
    );
  }

  return (
    <main className="request-page dashboard-page">
      <header className="request-header">
        <a className="auth-brand" href="/">FixLink<span>.</span></a>
        <LanguageSwitcher />
        <button className="text-button" onClick={signOut}>
          {t('signOut')}
        </button>
      </header>

      <section className="request-container dashboard-container">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">{t('customerDashboard')}</p>
            <h1>{t('dashboardWelcome')}</h1>
            <p className="auth-intro">{t('dashboardIntro')}</p>
          </div>
          <button
            className="primary-button dashboard-new-request"
            onClick={() => router.push('/request')}
          >
            + {t('newRepairRequest')}
          </button>
        </div>

        {error && (
          <div className="form-error dashboard-error" role="alert">
            {error}
            <button className="text-button" onClick={() => setError('')}>
              {t('dismiss')}
            </button>
          </div>
        )}

        <div className="dashboard-stats">
          <article className="dashboard-stat">
            <span>{t('activeBookings')}</span>
            <strong>{activeBookings}</strong>
          </article>
          <article className="dashboard-stat">
            <span>{t('requestsAwaitingQuotes')}</span>
            <strong>{requestsAwaitingQuotes}</strong>
          </article>
          <article className="dashboard-stat">
            <span>{t('completedRepairs')}</span>
            <strong>{completedBookings}</strong>
          </article>
        </div>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <p className="eyebrow">{t('yourRepairs')}</p>
              <h2>{t('repairRequests')}</h2>
            </div>
            <span className="dashboard-count">{requests.length}</span>
          </div>

          {requests.length === 0 ? (
            <div className="dashboard-empty">
              <h3>{t('noRepairRequests')}</h3>
              <p>{t('noRepairRequestsIntro')}</p>
              <button
                className="primary-button"
                onClick={() => router.push('/request')}
              >
                {t('createFirstRequest')}
              </button>
            </div>
          ) : (
            <div className="dashboard-list">
              {requests.map((request) => {
                const isExpanded = expandedRequest === request.id;
                const canViewQuotes = ['OPEN', 'QUOTED'].includes(request.status);

                return (
                  <article className="dashboard-card" key={request.id}>
                    <button
                      className="dashboard-card-toggle"
                      onClick={() => toggleQuotes(request)}
                      aria-expanded={isExpanded}
                    >
                      <div className="dashboard-card-main">
                        <span className="dashboard-category">{request.categoryName}</span>
                        <h3>
                          {[request.deviceBrand, request.deviceModel]
                            .filter(Boolean)
                            .join(' ') || request.categoryName}
                        </h3>
                        <p>{request.description}</p>
                        <span className="dashboard-date">
                          {formatDate(request.createdAt)}
                        </span>
                      </div>
                      <div className="dashboard-card-side">
                        <span className={`status-pill status-${request.status.toLowerCase()}`}>
                          {statusLabel(request.status)}
                        </span>
                        <span className="dashboard-expand">
                          {isExpanded ? '−' : '+'}
                        </span>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="dashboard-quotes">
                        <h4>{t('technicianQuotes')}</h4>

                        {loadingQuotes === request.id ? (
                          <p>{t('loadingQuotes')}</p>
                        ) : (quotes[request.id] || []).length === 0 ? (
                          <p>{t('noQuotesYet')}</p>
                        ) : (
                          (quotes[request.id] || []).map((quote) => (
                            <div className="dashboard-quote" key={quote.id}>
                              <div className="dashboard-quote-top">
                                <strong>{technicianName(quote.technician)}</strong>
                                <span className={`status-pill status-${quote.status.toLowerCase()}`}>
                                  {statusLabel(quote.status)}
                                </span>
                              </div>
                              <p className="dashboard-price">
                                {formatPrice(quote.priceMinor, quote.currencyCode)}
                              </p>
                              <p>{quote.scope}</p>
                              <div className="dashboard-quote-meta">
                                <span>
                                  {t('estimatedCompletion')}: {quote.estimatedCompletionHours}h
                                </span>
                                <span>{statusLabel(quote.serviceMode)}</span>
                              </div>
                              {quote.terms && <p>{quote.terms}</p>}
                              {quote.warranty && (
                                <p>{t('warranty')}: {quote.warranty}</p>
                              )}

                              {quote.status === 'SUBMITTED' && canViewQuotes && (
                                <button
                                  className="primary-button dashboard-accept"
                                  disabled={Boolean(acceptingQuote)}
                                  onClick={() => acceptQuote(quote.id, request.id)}
                                >
                                  {acceptingQuote === quote.id
                                    ? t('acceptingQuote')
                                    : t('acceptQuote')}
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <p className="eyebrow">{t('yourBookings')}</p>
              <h2>{t('repairBookings')}</h2>
            </div>
            <span className="dashboard-count">{bookings.length}</span>
          </div>

          {bookings.length === 0 ? (
            <div className="dashboard-empty">
              <h3>{t('noBookings')}</h3>
              <p>{t('noBookingsIntro')}</p>
            </div>
          ) : (
            <div className="dashboard-list">
              {bookings.map((item) => (
                <article className="dashboard-card dashboard-booking" key={item.booking.id}>
                  <div className="dashboard-card-main">
                    <span className="dashboard-category">
                      {item.category?.name || t('repairBooking')}
                    </span>
                    <h3>
                      {[item.request.deviceBrand, item.request.deviceModel]
                        .filter(Boolean)
                        .join(' ') || item.category?.name || t('repairBooking')}
                    </h3>
                    <p>{item.request.description}</p>
                    <p className="dashboard-technician">
                      {t('technician')}: {technicianName(item.technician)}
                    </p>
                    <p className="dashboard-price">
                      {formatPrice(item.quote.priceMinor, item.quote.currencyCode)}
                    </p>
                    <span className="dashboard-date">
                      {t('bookedOn')}: {formatDate(item.booking.acceptedAt)}
                    </span>
                  </div>
                  <div className="dashboard-card-side">
                    <span className={`status-pill status-${item.booking.status.toLowerCase()}`}>
                      {statusLabel(item.booking.status)}
                    </span>
                    {item.booking.status === 'COMPLETED' && (
                      <button
                        className="primary-button dashboard-accept"
                        disabled={Boolean(confirmingBooking)}
                        onClick={() => confirmBooking(item.booking.id)}
                      >
                        {confirmingBooking === item.booking.id
                          ? t('confirmingRepair')
                          : t('confirmRepair')}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
