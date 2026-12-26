'use client';

import { useEffect, useState } from "react";
import { LanguageSwitcher } from "../components/language-switcher";
import { useI18n } from "../components/i18n-provider";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

type AuthUser = { roles: string[] };

async function refreshAccessToken(): Promise<string | null> {
  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });
  if (!response.ok) return null;
  const data = await response.json();
  if (!data.accessToken) return null;
  sessionStorage.setItem("fixlink_access_token", data.accessToken);
  return data.accessToken;
}

export default function Home() {
  const { t } = useI18n();
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        let token = sessionStorage.getItem("fixlink_access_token");
        if (!token) token = await refreshAccessToken();

        if (!token) {
          sessionStorage.removeItem("fixlink_access_token");
          if (active) setAuthUser(null);
          return;
        }

        let response = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          credentials: "include",
        });

        if (response.status === 401) {
          token = await refreshAccessToken();
          if (token) {
            response = await fetch(`${API_URL}/auth/me`, {
              headers: { Authorization: `Bearer ${token}` },
              credentials: "include",
            });
          }
        }

        if (!response.ok) {
          if (response.status === 401) {
            sessionStorage.removeItem("fixlink_access_token");
          }
          if (active) setAuthUser(null);
          return;
        }

        const data = await response.json();
        if (active) setAuthUser({ roles: data.roles ?? [] });
      } catch {
        // Keep any existing token; a temporary network error should not log the user out.
        if (active) setAuthUser(null);
      }
    }

    loadUser();
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);
    setAuthError("");

    try {
      let token = sessionStorage.getItem("fixlink_access_token");
      if (!token) token = await refreshAccessToken();

      if (!token) {
        sessionStorage.removeItem("fixlink_access_token");
        setAuthUser(null);
        return;
      }

      let response = await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
      });

      if (response.status === 401) {
        token = await refreshAccessToken();
        if (token) {
          response = await fetch(`${API_URL}/auth/logout`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include",
          });
        }
      }

      if (!response.ok) {
        if (response.status === 401) {
          sessionStorage.removeItem("fixlink_access_token");
          setAuthUser(null);
          return;
        }
        throw new Error("Logout failed. Please try again.");
      }

      sessionStorage.removeItem("fixlink_access_token");
      setAuthUser(null);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Logout failed. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  const repairHref = authUser ? "/request" : "/login";

  const categories = [
    { icon: "❄️", name: t("refrigeratorCategory"), detail: t("refrigeratorDetail") },
    { icon: "🧺", name: t("washingCategory"), detail: t("washingDetail") },
    { icon: "📺", name: t("televisionCategory"), detail: t("televisionDetail") },
    { icon: "📱", name: t("phoneCategory"), detail: t("phoneDetail") },
    { icon: "💻", name: t("laptopCategory"), detail: t("laptopDetail") },
    { icon: "🍳", name: t("otherAppliancesCategory"), detail: t("otherAppliancesDetail") },
  ];

  const steps = [
    { number: "01", title: t("tellUsBroken"), description: t("tellUsBrokenDescription") },
    { number: "02", title: t("compareQuotes"), description: t("compareQuotesDescription") },
    { number: "03", title: t("getFixedConfidence"), description: t("getFixedDescription") },
  ];

  return (
    <main>
      <header className="site-header">
        <div className="container nav-inner">
          <a className="brand" href="/" aria-label="FixLink home">
            <span className="brand-mark">F</span>
            <span>fix<span className="brand-accent">link</span></span>
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#services">{t("services")}</a>
            <a href="#how-it-works">{t("howItWorks")}</a>
            <a href="#technicians">{t("forTechnicians")}</a>
          </nav>

          <div className="nav-actions">
            <LanguageSwitcher />
            {authUser ? (
              <>
                <a className="login-link" href="/dashboard">{t("customerDashboard")}</a>
                <a className="button button-small button-dark" href="/dashboard">
                  {t("getStarted")} <span aria-hidden="true">↗</span>
                </a>
                <details style={{ position: "relative" }}>
                  <summary
                    aria-label="Account options"
                    title="Account options"
                    style={{
                      listStyle: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      border: "1px solid currentColor",
                      fontSize: "18px",
                    }}
                  >
                    <span aria-hidden="true">👤</span>
                  </summary>
                  <div
                    style={{
                      position: "absolute",
                      top: "calc(100% + 8px)",
                      right: 0,
                      zIndex: 20,
                      minWidth: "140px",
                      padding: "8px",
                      background: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        border: 0,
                        borderRadius: "6px",
                        background: "transparent",
                        color: "#b42318",
                        textAlign: "left",
                        cursor: isLoggingOut ? "wait" : "pointer",
                      }}
                    >
                      {isLoggingOut ? "Signing out..." : t("signOut")}
                    </button>
                  </div>
                </details>
              </>
            ) : (
              <>
                <a className="login-link" href="/login">{t("login")}</a>
                <a className="button button-small button-dark" href="/register">
                  {t("getStarted")} <span aria-hidden="true">↗</span>
                </a>
              </>
            )}
          </div>
        </div>
      </header>

      {authError && (
        <p role="alert" className="container">{authError}</p>
      )}

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              {t("repairsMadeSimple")}
            </div>

            <h1>
              {t("brokenThings")}
              <br />
              <span>{t("weKnowWhoCanFix")}</span>
            </h1>

            <p className="hero-description">{t("heroDescription")}</p>

            <div className="hero-actions">
              <a className="button button-primary" href={repairHref}>
                {t("requestRepair")} <span aria-hidden="true">→</span>
              </a>
              <a className="text-link" href="#how-it-works">
                {t("seeHowItWorks")} <span aria-hidden="true">↓</span>
              </a>
            </div>

            <div className="hero-note">
              <span className="note-check">✓</span>
              {t("repairYourChoice")}
            </div>
          </div>

          <div className="hero-visual" aria-label="Repair services illustration">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />

            <div className="visual-center">
              <div className="tool-symbol">🔧</div>
              <span>{t("fixItRight")}</span>
            </div>

            <div className="floating-card floating-card-top">
              <span className="floating-icon">❄️</span>
              <span>
                <strong>{t("homeAppliances")}</strong>
                <small>{t("coolingWashingMore")}</small>
              </span>
            </div>

            <div className="floating-card floating-card-bottom">
              <span className="floating-icon">📱</span>
              <span>
                <strong>{t("phonesComputers")}</strong>
                <small>{t("repairsBySkilledPros")}</small>
              </span>
            </div>

            <div className="visual-caption">
              <span className="caption-dot" />
              {t("betterWayToFix")}
            </div>
          </div>
        </div>
      </section>

      <section className="services section" id="services">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">{t("whatNeedsFixingEyebrow")}</div>
              <h2>{t("onePlaceEssentials")}</h2>
              <p>{t("findRightProfessional")}</p>
            </div>
            <a className="text-link section-link" href={repairHref}>
              {t("exploreRepairs")} <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <a className="category-card" href={repairHref} key={category.name}>
                <span className="category-icon">{category.icon}</span>
                <span className="category-name">{category.name}</span>
                <span className="category-detail">{category.detail}</span>
                <span className="category-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="how-section section" id="how-it-works">
        <div className="container">
          <div className="center-heading">
            <div className="eyebrow">{t("simpleStartFinish")}</div>
            <h2>{t("gettingFixedSimple")}</h2>
            <p>{t("threeSteps")}</p>
          </div>

          <div className="steps-grid">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="trust-section">
        <div className="container trust-inner">
          <div>
            <div className="eyebrow eyebrow-light">{t("builtAroundChoice")}</div>
            <h2>{t("goodRepairsRightPerson")}</h2>
            <p>{t("trustDescription")}</p>
          </div>
          <div className="trust-points">
            <div><span>✓</span> {t("reviewedApplications")}</div>
            <div><span>✓</span> {t("clearQuotes")}</div>
            <div><span>✓</span> {t("customerConfirmed")}</div>
          </div>
        </div>
      </section>

      <section className="technician-section section" id="technicians">
        <div className="container technician-inner">
          <div>
            <div className="eyebrow">{t("forRepairProfessionals")}</div>
            <h2>{t("skillsMoreOpportunities")}</h2>
            <p>{t("technicianDescription")}</p>
          </div>
          <a className="button button-dark" href="/technician/apply">
            {t("applyTechnician")} <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <a className="brand footer-brand" href="/">
            <span className="brand-mark">F</span>
            <span>fix<span className="brand-accent">link</span></span>
          </a>
          <p>{t("footerTagline")}</p>
          <span className="copyright">© 2026 FixLink</span>
        </div>
      </footer>
    </main>
  );
}
