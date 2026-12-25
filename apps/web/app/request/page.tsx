'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LanguageSwitcher } from '../../components/language-switcher';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

const MARKET_ID = '94612bbd-92f0-456c-9bdf-0a1291e76947';
const ADDIS_AREA_ID = '486a8453-f859-40f7-bf41-11b840345359';

const CATEGORIES = [
  { id: '4754c3ef-6f63-4ded-8643-7421df80d097', name: 'Refrigerator Repair' },
  { id: 'a35a353f-ef3b-4e40-bf1b-3a7bb7ac6e25', name: 'Washing Machine Repair' },
];

type CreatedRequest = {
  id: string;
  status: string;
};

export default function RequestPage() {
  const router = useRouter();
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
      const response = await fetch(`${API}/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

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
    return <main className="request-page"><p>Checking your session…</p></main>;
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
          Sign out
        </button>
      </header>

      <section className="request-container">
        <p className="eyebrow">REPAIR REQUEST</p>
        <h1>What needs fixing?</h1>
        <p className="auth-intro">
          Tell us about the problem. Eligible repair professionals can then review your request.
        </p>

        {created ? (
          <div className="success-panel">
            <div className="success-mark">✓</div>
            <h2>Request submitted</h2>
            <p>Your repair request is now open for eligible technicians.</p>
            <div className="request-reference">
              <span>Request reference</span>
              <strong>{created.id}</strong>
            </div>
            <p className="status-label">Status: {created.status}</p>
            <button className="primary-button" onClick={() => router.push('/')}>
              Back to home
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="app-form request-form">
            <label htmlFor="category">What do you need repaired?</label>
            <select
              id="category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>

            <div className="form-row">
              <div>
                <label htmlFor="brand">Device brand <span>(optional)</span></label>
                <input
                  id="brand"
                  value={deviceBrand}
                  onChange={(event) => setDeviceBrand(event.target.value)}
                  maxLength={100}
                  placeholder="e.g. Samsung"
                />
              </div>
              <div>
                <label htmlFor="model">Model <span>(optional)</span></label>
                <input
                  id="model"
                  value={deviceModel}
                  onChange={(event) => setDeviceModel(event.target.value)}
                  maxLength={120}
                  placeholder="e.g. Family Hub"
                />
              </div>
            </div>

            <label htmlFor="description">Describe the problem</label>
            <textarea
              id="description"
              required
              minLength={10}
              maxLength={3000}
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What happened? When did you notice the problem?"
            />

            <label htmlFor="service-mode">Where would you like the repair?</label>
            <select
              id="service-mode"
              value={servicePreference}
              onChange={(event) => setServicePreference(event.target.value)}
            >
              <option value="CUSTOMER_LOCATION">At my location</option>
              <option value="SHOP">At the technician's shop</option>
              <option value="EITHER">Either option works</option>
            </select>

            {servicePreference === 'CUSTOMER_LOCATION' && (
              <>
                <label htmlFor="address">Your service address</label>
                <textarea
                  id="address"
                  required
                  rows={2}
                  maxLength={1000}
                  value={customerAddress}
                  onChange={(event) => setCustomerAddress(event.target.value)}
                  placeholder="Your area, street, building or useful directions"
                />
                <p className="field-note">
                  Your precise address is stored with your request and is not shown in technician discovery.
                </p>
              </>
            )}

            <p className="field-note">Service area: Addis Ababa, Ethiopia.</p>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="primary-button" disabled={loading}>
              {loading ? 'Submitting request…' : 'Submit repair request'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
