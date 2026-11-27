
function HomePage({ onLogin, onRegister }) {
  return (
    <div className="landing-page">

      <nav className="landing-nav">
        <h2>Warranty Tracker</h2>

        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>

          <button className="landing-login" onClick={onLogin}>
            Login
          </button>

          <button className="landing-register" onClick={onRegister}>
            Register
          </button>
        </div>
      </nav>

      
<section className="landing-hero">
  <div className="hero-glow"></div>

  <div className="hero-content">
    <span className="hero-tag">
      <span className="hero-tag-dot"></span>
      YOUR PERSONAL WARRANTY MANAGER
    </span>

    <h1>
      Your purchases.
      <br />
      Your protection.
      <br />
      <span>All in one place.</span>
    </h1>

    <p>
      Never lose an invoice or forget a warranty deadline again.
      Organize your products, track coverage, and keep every
      important document within reach.
    </p>

    <div className="hero-actions">
      <button className="hero-cta" onClick={onRegister}>
        Get Started — It's Free <span>→</span>
      </button>

      <button className="hero-secondary" onClick={onLogin}>
        Sign in to your account
      </button>
    </div>

    <div className="hero-trust">
      <span>✓</span> Simple to use
      <span>✓</span> All your warranties in one place
    </div>
  </div>

  
<div className="hero-preview">
  <div className="preview-topbar">
    <span></span>
    <span></span>
    <span></span>
    <p>Warranty Tracker Dashboard</p>
  </div>

  <div className="preview-content">
    <div className="preview-sidebar">
      <strong>WT.</strong>
      <span>Dashboard</span>
      <span>Products</span>
      <span>Documents</span>
    </div>

    <div className="preview-dashboard">
      <h3>Overview</h3>

      <div className="preview-stats">
        <div><small>Total Products</small><strong>12</strong></div>
        <div><small>Active</small><strong>08</strong></div>
        <div><small>Expiring Soon</small><strong>03</strong></div>
      </div>

      <div className="preview-product">
        <strong>My Products</strong>
        <p>Smartphone <span>Active</span></p>
        <p>Laptop <span>Expiring Soon</span></p>
        <p>Smart TV <span>Active</span></p>
      </div>
    </div>
  </div>
</div>

</section>

      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <span>FEATURES</span>
          <h2>Everything you need, in one place.</h2>
          <p>Manage your purchases and warranties without the hassle.</p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <span>📦</span>
            <h3>Product Management</h3>
            <p>Keep all your registered products organized.</p>
          </div>

          <div className="feature-card">
            <span>🔔</span>
            <h3>Warranty Reminders</h3>
            <p>Stay informed about warranties approaching expiry.</p>
          </div>

          <div className="feature-card">
            <span>📄</span>
            <h3>Document Storage</h3>
            <p>Keep invoices, receipts and warranty documents together.</p>
          </div>

          <div className="feature-card">
            <span>🛡️</span>
            <h3>Simple Organization</h3>
            <p>Find important warranty information whenever you need it.</p>
          </div>
        </div>
      </section>

      <section className="landing-how" id="how-it-works">
        <div className="landing-section-heading">
          <span>HOW IT WORKS</span>
          <h2>Get organized in three simple steps.</h2>
        </div>

        <div className="steps-grid">
          <div><strong>01</strong><h3>Create an account</h3><p>Register to get started.</p></div>
          <div><strong>02</strong><h3>Add your products</h3><p>Enter product and warranty details.</p></div>
          <div><strong>03</strong><h3>Stay informed</h3><p>Track warranties and store documents.</p></div>
        </div>
      </section>

      <footer className="landing-footer">
        <strong>Warranty Tracker</strong>
        <p>Keep every purchase protected and organized.</p>
        <span>© 2026 Warranty Tracker</span>
      </footer>

    </div>
  );
}

export default HomePage;
