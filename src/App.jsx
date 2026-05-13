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
  // Load shared audit from URL on initial render (computed in initializers, not effects)
  const sharedMatch = window.location.pathname.match(/^\/audit\/([a-z0-9]+)$/);
  const sharedAuditData = (() => {
    if (!sharedMatch) return null;
    const stored = sessionStorage.getItem(`audit_${sharedMatch[1]}`);
    if (!stored) return null;
    try { return JSON.parse(stored); } catch { return null; /* ignore malformed data */ }
  })();

  const [view, setView] = useState(sharedAuditData ? 'results' : 'home');
  const [audit, setAudit] = useState(sharedAuditData);
  const [shareId, setShareId] = useState(sharedMatch?.[1] || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await new Promise(r => setTimeout(r, 800)); // brief delay for UX
      const result = runAudit(formData);
      const id = generateShareId();
      result.shareId = id;

      // Save to sessionStorage for share URL
      try { sessionStorage.setItem(`audit_${id}`, JSON.stringify(result)); } catch { /* ignore quota errors */ }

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
