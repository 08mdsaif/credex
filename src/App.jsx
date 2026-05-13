import { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import Testimonials from './components/Testimonials.jsx';
import SpendForm from './components/SpendForm.jsx';
import AuditResults from './components/AuditResults.jsx';
import FAQ from './components/FAQ.jsx';
import Footer from './components/Footer.jsx';
import { runAudit } from './auditEngine.js';
import { usePersistedState, generateShareId } from './utils.js';
import { saveAudit } from './supabaseClient.js';

export default function App() {
  // Theme
  const [theme, setTheme] = usePersistedState('ai_audit_theme', 'dark');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  // Form state (persisted)
  const [formState, setFormState] = usePersistedState('ai_audit_form_v2', null);

  // App state
  const [view, setView] = useState('home'); // 'home' | 'results'
  const [audit, setAudit] = useState(null);
  const [shareId, setShareId] = useState('');
  const [loading, setLoading] = useState(false);

  // Check for shared audit URL on load
  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/^\/audit\/([a-z0-9]+)$/);
    if (match) {
      // Load shared audit — in production, fetch from Supabase
      // For now, redirect to form
      const stored = sessionStorage.getItem(`audit_${match[1]}`);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setAudit(parsed);
          setShareId(match[1]);
          setView('results');
        } catch { /* fall through to home */ }
      }
    }
  }, []);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await new Promise(r => setTimeout(r, 800)); // brief delay for UX
      const result = runAudit(formData);
      const id = generateShareId();
      result.shareId = id;

      // Save to sessionStorage for share URL
      try { sessionStorage.setItem(`audit_${id}`, JSON.stringify(result)); } catch {}

      // Save to Supabase (non-blocking)
      saveAudit(result, id).catch(() => {});

      setAudit(result);
      setShareId(id);
      setView('results');

      // Update URL without navigation
      window.history.pushState({}, '', `/audit/${id}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setView('home');
    setAudit(null);
    window.history.pushState({}, '', '/');
    setTimeout(() => {
      document.getElementById('audit')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div id="app">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      {view === 'home' ? (
        <>
          <Hero />
          <HowItWorks />
          <SpendForm
            onSubmit={handleSubmit}
            loading={loading}
            savedState={formState}
            onStateChange={setFormState}
          />
          <Testimonials />
          <FAQ />
        </>
      ) : (
        <AuditResults
          audit={audit}
          shareId={shareId}
          onReset={handleReset}
        />
      )}

      <Footer />
    </div>
  );
}
