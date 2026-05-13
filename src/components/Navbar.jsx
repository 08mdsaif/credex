import { useState, useEffect } from 'react';
import './Navbar.css';

export default function Navbar({ theme, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`navbar${scrolled ? ' navbar--scrolled' : ''}`} role="navigation" aria-label="Main navigation">
      <div className="navbar__inner container">
        <a href="/" className="navbar__logo" aria-label="AI Spend Audit Home">
          <span className="navbar__logo-icon">⚡</span>
          <span className="navbar__logo-text">
            <span className="gradient-text">AI</span>Audit
          </span>
        </a>

        <div className={`navbar__links${menuOpen ? ' navbar__links--open' : ''}`}>
          <a href="#how-it-works" className="navbar__link" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#features" className="navbar__link" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#testimonials" className="navbar__link" onClick={() => setMenuOpen(false)}>Reviews</a>
          <a href="#audit" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
            Free Audit →
          </a>
        </div>

        <div className="navbar__actions">
          <button
            className="navbar__theme-toggle"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            className="navbar__hamburger"
            onClick={() => setMenuOpen(v => !v)}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
    </nav>
  );
}
