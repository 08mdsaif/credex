import { useState } from 'react';
import { saveLead } from '../supabaseClient.js';
import { checkRateLimit } from '../utils.js';
import './LeadCapture.css';

// Honeypot field name — bots fill this, humans don't
const HONEYPOT = 'website_url';

export default function LeadCapture({ shareId, auditData, onDone }) {
  const [form, setForm] = useState({ email: '', company: '', role: '', teamSize: '', [HONEYPOT]: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Honeypot check
    if (form[HONEYPOT]) return;

    // Rate limit
    const { allowed } = checkRateLimit();
    if (!allowed) {
      setError('Too many requests. Please wait a few minutes and try again.');
      return;
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Save to Supabase
      await saveLead({
        email: form.email,
        company: form.company,
        role: form.role,
        teamSize: form.teamSize,
      }, shareId);

      // Send transactional email via Resend (server-side endpoint)
      // In production this would be a server function; we call our proxy
      const resendKey = import.meta.env.VITE_RESEND_API_KEY;
      if (resendKey) {
        try {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${resendKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: 'AI Audit <noreply@aiaudit.app>',
              to: form.email,
              subject: `Your AI Spend Audit — $${auditData.totalMonthlySavings}/mo savings found`,
              html: buildEmailHtml(form, auditData),
            }),
          });
        } catch { /* email failure is non-fatal */ }
      }

      onDone();
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="lc-form">
      <h4>📧 Get this report by email</h4>
      <p className="lc-sub">
        We'll send you a full breakdown. For high-savings cases, Credex may reach out about discounted credits.
      </p>

      {/* Honeypot — hidden from users */}
      <div style={{ display: 'none' }} aria-hidden="true">
        <input
          tabIndex="-1"
          autoComplete="off"
          name={HONEYPOT}
          value={form[HONEYPOT]}
          onChange={e => update(HONEYPOT, e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="lc-email" className="form-label">Email *</label>
        <input
          id="lc-email"
          type="email"
          className="form-input"
          placeholder="you@company.com"
          value={form.email}
          onChange={e => update('email', e.target.value)}
          required
          autoComplete="email"
        />
      </div>

      <div className="lc-optional-row">
        <div className="form-group">
          <label htmlFor="lc-company" className="form-label">Company</label>
          <input
            id="lc-company"
            type="text"
            className="form-input"
            placeholder="Acme Inc."
            value={form.company}
            onChange={e => update('company', e.target.value)}
            autoComplete="organization"
          />
        </div>
        <div className="form-group">
          <label htmlFor="lc-role" className="form-label">Your role</label>
          <input
            id="lc-role"
            type="text"
            className="form-input"
            placeholder="CTO, Founder…"
            value={form.role}
            onChange={e => update('role', e.target.value)}
            autoComplete="organization-title"
          />
        </div>
      </div>

      {error && <p className="lc-error" role="alert">{error}</p>}

      <button
        type="submit"
        className="btn btn-primary"
        style={{ width: '100%', marginTop: 4 }}
        disabled={loading}
        id="submit-lead-btn"
      >
        {loading ? <><span className="spinner" /> Sending…</> : 'Send me the full report →'}
      </button>
      <p className="lc-privacy">We never share your email. Unsubscribe any time.</p>
    </form>
  );
}

function buildEmailHtml(form, audit) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Your AI Spend Audit</title></head>
<body style="font-family:Inter,sans-serif;background:#0a0b0f;color:#f0f1f8;padding:40px 20px;max-width:600px;margin:0 auto">
  <div style="background:linear-gradient(135deg,#7c6aff,#22d3a0);padding:2px;border-radius:16px">
    <div style="background:#111218;border-radius:14px;padding:32px">
      <h1 style="font-size:28px;margin:0 0 8px">Your AI Spend Audit</h1>
      <p style="color:#9b9db8;margin:0 0 28px">Hi${form.company ? ` from ${form.company}` : ''}! Here's your personalized AI spend analysis.</p>

      <div style="background:#1e1f2a;border-radius:12px;padding:24px;margin-bottom:20px;text-align:center">
        <p style="color:#9b9db8;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;margin:0 0 8px">Potential Monthly Savings</p>
        <p style="font-size:48px;font-weight:900;margin:0;background:linear-gradient(135deg,#7c6aff,#22d3a0);-webkit-background-clip:text;-webkit-text-fill-color:transparent">
          $${audit.totalMonthlySavings}
        </p>
        <p style="color:#9b9db8;margin:4px 0 0">($${audit.totalAnnualSavings}/year)</p>
      </div>

      <p style="color:#9b9db8;font-size:14px">View your full interactive audit at the link below. For teams with significant savings, Credex can help you source discounted AI credits at 15–35% below retail.</p>

      <div style="margin-top:24px;text-align:center">
        <a href="${window.location.origin}/audit/${audit.shareId || ''}" style="background:linear-gradient(135deg,#7c6aff,#22d3a0);color:#fff;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:600;display:inline-block">
          View Full Audit →
        </a>
      </div>

      <hr style="border:none;border-top:1px solid rgba(255,255,255,0.08);margin:28px 0">
      <p style="color:#6b6d88;font-size:12px;text-align:center;margin:0">
        AI Spend Audit by Credex · <a href="#" style="color:#7c6aff">Unsubscribe</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;
}
