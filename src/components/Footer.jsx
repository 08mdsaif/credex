import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="container footer__inner">
        <div className="footer__brand">
          <div className="footer__logo">
            <span>⚡</span>
            <span><span className="gradient-text">AI</span>Audit</span>
          </div>
          <p className="footer__tagline">
            The free AI spend audit for startups.<br />
            Built by <a href="https://credex.ai" target="_blank" rel="noopener noreferrer">Credex</a>.
          </p>
          <p className="footer__pricing-note">
            All pricing data sourced from official vendor pages. See{' '}
            <a href="https://github.com/yourusername/aiaudit/blob/main/PRICING_DATA.md" target="_blank" rel="noopener noreferrer">
              PRICING_DATA.md
            </a>{' '}for citations.
          </p>
        </div>

        <div className="footer__links">
          <div className="footer__col">
            <h4>Tool</h4>
            <a href="#audit">Run an audit</a>
            <a href="#how-it-works">How it works</a>
            <a href="#testimonials">Reviews</a>
          </div>
          <div className="footer__col">
            <h4>Resources</h4>
            <a href="https://github.com/yourusername/aiaudit" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://github.com/yourusername/aiaudit/blob/main/PRICING_DATA.md" target="_blank" rel="noopener noreferrer">Pricing sources</a>
            <a href="https://credex.ai" target="_blank" rel="noopener noreferrer">About Credex</a>
          </div>
          <div className="footer__col">
            <h4>Legal</h4>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </div>
        </div>
      </div>
      <div className="footer__bottom container">
        <p>© 2026 AI Spend Audit · Made with ☕ and questionable spending on AI tools</p>
        <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>
          Pricing data last verified: May 2026. Actual savings may vary. Not financial advice.
        </p>
      </div>
    </footer>
  );
}
