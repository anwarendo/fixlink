const categories = [
  { icon: "❄️", name: "Refrigerators", detail: "Cooling and freezer repairs" },
  { icon: "🧺", name: "Washing machines", detail: "Washers and laundry care" },
  { icon: "📺", name: "Televisions", detail: "TV screens and display issues" },
  { icon: "📱", name: "Phones", detail: "Smartphone repairs" },
  { icon: "💻", name: "Laptops", detail: "Computer and laptop repairs" },
  { icon: "🍳", name: "Other appliances", detail: "Everyday home appliances" },
];

const steps = [
  {
    number: "01",
    title: "Tell us what is broken",
    description: "Describe the problem, choose your service location, and share photos if helpful.",
  },
  {
    number: "02",
    title: "Compare technician quotes",
    description: "Review available professionals, prices, repair details, and estimated completion.",
  },
  {
    number: "03",
    title: "Get it fixed with confidence",
    description: "Book your preferred technician, follow the repair, and confirm when the work is done.",
  },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <div className="container nav-inner">
          <a className="brand" href="/" aria-label="FixLink home">
            <span className="brand-mark">F</span>
            <span>fix<span className="brand-accent">link</span></span>
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#services">Services</a>
            <a href="#how-it-works">How it works</a>
            <a href="#technicians">For technicians</a>
          </nav>

          <div className="nav-actions">
            <a className="login-link" href="/login">Log in</a>
            <a className="button button-small button-dark" href="/request">
              Get started <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              REPAIRS MADE SIMPLE
            </div>

            <h1>
              Broken things?
              <br />
              <span>We know</span> who can fix them.
            </h1>

            <p className="hero-description">
              Connect with skilled local repair professionals. Compare quotes,
              choose your technician, and get back to what matters.
            </p>

            <div className="hero-actions">
              <a className="button button-primary" href="/request">
                Request a repair <span aria-hidden="true">→</span>
              </a>
              <a className="text-link" href="#how-it-works">
                See how it works <span aria-hidden="true">↓</span>
              </a>
            </div>

            <div className="hero-note">
              <span className="note-check">✓</span>
              Your repair. Your choice. Your trusted technician.
            </div>
          </div>

          <div className="hero-visual" aria-label="Repair services illustration">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />

            <div className="visual-center">
              <div className="tool-symbol">🔧</div>
              <span>FIX IT RIGHT</span>
            </div>

            <div className="floating-card floating-card-top">
              <span className="floating-icon">❄️</span>
              <span>
                <strong>Home appliances</strong>
                <small>Cooling, washing & more</small>
              </span>
            </div>

            <div className="floating-card floating-card-bottom">
              <span className="floating-icon">📱</span>
              <span>
                <strong>Phones & computers</strong>
                <small>Repairs by skilled pros</small>
              </span>
            </div>

            <div className="visual-caption">
              <span className="caption-dot" />
              A better way to get things fixed.
            </div>
          </div>
        </div>
      </section>

      <section className="services section" id="services">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">WHAT NEEDS FIXING?</div>
              <h2>One place for the things you rely on.</h2>
              <p>Find the right repair professional for your everyday essentials.</p>
            </div>
            <a className="text-link section-link" href="/request">
              Explore repairs <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <a
                className="category-card"
                href="/request"
                key={category.name}
              >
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
            <div className="eyebrow">SIMPLE FROM START TO FINISH</div>
            <h2>Getting it fixed shouldn't be complicated.</h2>
            <p>Three straightforward steps between a problem and a solution.</p>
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
            <div className="eyebrow eyebrow-light">BUILT AROUND YOUR CHOICE</div>
            <h2>Good repairs start with the right person.</h2>
            <p>
              Review technician profiles, compare quotes, and agree on the
              repair before booking. Stay informed throughout the process.
            </p>
          </div>
          <div className="trust-points">
            <div><span>✓</span> Reviewed technician applications</div>
            <div><span>✓</span> Clear repair quotes</div>
            <div><span>✓</span> Customer-confirmed completion</div>
          </div>
        </div>
      </section>

      <section className="technician-section section" id="technicians">
        <div className="container technician-inner">
          <div>
            <div className="eyebrow">FOR REPAIR PROFESSIONALS</div>
            <h2>Your skills deserve more opportunities.</h2>
            <p>
              Join a marketplace that helps customers discover your repair
              services. Apply, get your skills reviewed, and grow your work.
            </p>
          </div>
          <a className="button button-dark" href="/technician/apply">
            Apply as a technician <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <a className="brand footer-brand" href="/">
            <span className="brand-mark">F</span>
            <span>fix<span className="brand-accent">link</span></span>
          </a>
          <p>Making repairs easier, one connection at a time.</p>
          <span className="copyright">© 2026 FixLink</span>
        </div>
      </footer>
    </main>
  );
}
