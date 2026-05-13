import { useState, useEffect } from 'react';
import { fmt } from '../utils.js';
import { generateAISummary } from '../aiSummary.js';
import LeadCapture from './LeadCapture.jsx';
import './AuditResults.css';

function FindingBadge({ type }) {
  const map = {
    saving:      { cls: 'badge-red',    icon: '💸', label: 'Saving found' },
    alternative: { cls: 'badge-yellow', icon: '🔄', label: 'Alternative' },
    credex:      { cls: 'badge-purple', icon: '⚡', label: 'Credex deal' },
    info:        { cls: 'badge-green',  icon: '✓',  label: 'Optimal' },
    question:    { cls: 'badge-yellow', icon: '?',  label: 'Check this' },
  };
  const b = map[type] || map.info;
  return <span className={`badge ${b.cls}`}>{b.icon} {b.label}</span>;
}

function ToolResult({ data }) {
  const [open, setOpen] = useState(true);
  const totalSaving = data.potentialSavings || 0;

  return (
    <div className={`ar-tool card${totalSaving > 0 ? ' ar-tool--has-saving' : ''}`}>
      <button
        className="ar-tool__header"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
      >
        <div className="ar-tool__identity">
          <span className="ar-tool__icon">{data.icon}</span>
          <div>
            <div className="ar-tool__name">{data.toolName}</div>
            <div className="ar-tool__meta">
              {data.plan && <span className="badge badge-purple" style={{ fontSize: 10 }}>{data.plan}</span>}
              {data.seats > 1 && <span className="ar-tool__seats"> · {data.seats} seats</span>}
            </div>
          </div>
        </div>
        <div className="ar-tool__summary">
          {data.currentSpend > 0 && (
            <div className="ar-tool__spend">{fmt(data.currentSpend)}<span>/mo</span></div>
          )}
          {totalSaving > 0 && (
            <div className="ar-tool__saving">−{fmt(totalSaving)}/mo potential</div>
          )}
          <span className={`ar-tool__chevron${open ? ' ar-tool__chevron--open' : ''}`}>▾</span>
        </div>
      </button>

      {open && (
        <div className="ar-tool__findings">
          {data.findings.map((f, i) => (
            <div key={i} className={`ar-finding ar-finding--${f.type}`}>
              <div className="ar-finding__top">
                <FindingBadge type={f.type} />
                {f.monthlySaving > 0 && (
                  <span className="ar-finding__amount">Save {fmt(f.monthlySaving)}/mo</span>
                )}
              </div>
              <p className="ar-finding__message">{f.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AuditResults({ audit, shareId, onReset }) {
  const [aiSummary, setAiSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showLead, setShowLead] = useState(false);
  const [leadDone, setLeadDone] = useState(false);

  const shareUrl = `${window.location.origin}/audit/${shareId}`;

  useEffect(() => {
    let cancelled = false;
    // summaryLoading is initialized to true, no need to set it again here
    generateAISummary(audit).then(text => {
      if (!cancelled) { setAiSummary(text); setSummaryLoading(false); }
    });
    return () => { cancelled = true; };
  }, [audit]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const { totalCurrentSpend, totalMonthlySavings, totalAnnualSavings, isOptimal, isHighSavings } = audit;
  const savingsPct = totalCurrentSpend > 0 ? Math.round((totalMonthlySavings / totalCurrentSpend) * 100) : 0;

  return (
    <div className="ar-wrapper animate-fade-in">
      <div className="container">

        {/* ── Hero savings ── */}
        <div className={`ar-hero card${isHighSavings ? ' ar-hero--high' : isOptimal ? ' ar-hero--optimal' : ''}`}>
          {isOptimal ? (
            <>
              <div className="ar-hero__icon">🏆</div>
              <h2 className="ar-hero__headline display">You're spending well</h2>
              <p className="ar-hero__sub">
                Your current AI tool stack appears optimized. We found less than $20/mo in potential savings.
                We'll notify you when pricing changes or new alternatives suit your stack.
              </p>
              <div className="ar-hero__stats">
                <div className="ar-stat">
                  <span className="ar-stat__label">Current spend</span>
                  <span className="ar-stat__value">{fmt(totalCurrentSpend)}/mo</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="ar-hero__tag">
                {isHighSavings ? '🔥 High savings opportunity' : '💡 Savings found'}
              </div>
              <h2 className="ar-hero__headline display">
                <span className="gradient-text">{fmt(totalMonthlySavings)}</span>/mo
                <span className="ar-hero__ann"> · {fmt(totalAnnualSavings)}/yr</span>
              </h2>
              <p className="ar-hero__sub">
                Your team could save {savingsPct}% of current AI spend ({fmt(totalCurrentSpend)}/mo)
                through plan right-sizing and tool consolidation.
              </p>
              <div className="ar-hero__stats">
                <div className="ar-stat">
                  <span className="ar-stat__label">Current spend</span>
                  <span className="ar-stat__value">{fmt(totalCurrentSpend)}/mo</span>
                </div>
                <div className="ar-stat ar-stat--highlight">
                  <span className="ar-stat__label">Potential savings</span>
                  <span className="ar-stat__value gradient-text">{fmt(totalMonthlySavings)}/mo</span>
                </div>
                <div className="ar-stat">
                  <span className="ar-stat__label">Annual savings</span>
                  <span className="ar-stat__value">{fmt(totalAnnualSavings)}/yr</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* ── Credex CTA (high savings) ── */}
        {isHighSavings && (
          <div className="ar-credex card card-glow" aria-label="Credex savings opportunity">
            <div className="ar-credex__body">
              <span className="ar-credex__badge badge badge-purple">⚡ Credex Partnership</span>
              <h3>Capture even more savings with Credex</h3>
              <p>
                You're spending over $500/mo on AI tools. Credex sources discounted AI credits — Cursor,
                Claude, ChatGPT Enterprise, and more — from companies that overforecast or pivoted. The
                discount is real: 15–35% below retail, same APIs.
              </p>
            </div>
            <a
              href="https://credex.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              id="credex-cta-btn"
            >
              Book a free Credex consultation →
            </a>
          </div>
        )}

        <div className="ar-main-grid">
          {/* ── Tool results ── */}
          <div className="ar-tools-col">
            <h3 className="ar-section-title">Per-tool breakdown</h3>
            <div className="ar-tools-list">
              {Object.entries(audit.results).map(([key, data]) => (
                <ToolResult key={key} data={data} />
              ))}
            </div>
          </div>

          {/* ── Sidebar ── */}
          <div className="ar-sidebar">

            {/* AI Summary */}
            <div className="card ar-summary">
              <div className="ar-summary__header">
                <span>🤖</span>
                <h4>AI Analysis</h4>
                <span className="badge badge-purple" style={{ fontSize: 10, marginLeft: 'auto' }}>Powered by Claude</span>
              </div>
              {summaryLoading ? (
                <div className="ar-summary__loading">
                  <span className="spinner" />
                  <span>Generating personalized summary…</span>
                </div>
              ) : (
                <p className="ar-summary__text">{aiSummary}</p>
              )}
            </div>

            {/* Share */}
            <div className="card ar-share">
              <h4>📤 Share this audit</h4>
              <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 12 }}>
                Unique URL — company name and email stripped from public view.
              </p>
              <div className="ar-share__url">
                <span className="ar-share__link">{shareUrl}</span>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={handleCopyLink}
                  id="copy-share-link-btn"
                  aria-label="Copy share link"
                >
                  {copied ? '✓ Copied' : 'Copy'}
                </button>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <a
                  href={`https://twitter.com/intent/tweet?text=My team could save ${fmt(totalMonthlySavings)}/mo on AI tools — free audit:&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="btn btn-sm btn-ghost" style={{ flex: 1, justifyContent: 'center' }}
                  id="share-twitter-btn"
                >𝕏 Share</a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="btn btn-sm btn-ghost" style={{ flex: 1, justifyContent: 'center' }}
                  id="share-linkedin-btn"
                >in Share</a>
              </div>
            </div>

            {/* Lead capture */}
            {!leadDone ? (
              <div className="card ar-lead">
                {!showLead ? (
                  <div className="ar-lead__teaser">
                    <h4>📧 Get this report by email</h4>
                    <p style={{ fontSize: 13, color: 'var(--text-2)', margin: '8px 0 14px' }}>
                      {isOptimal
                        ? "We'll notify you when new optimizations apply to your stack."
                        : `Get a full PDF + Credex will reach out for high-savings cases like yours.`}
                    </p>
                    <button
                      className="btn btn-secondary"
                      style={{ width: '100%' }}
                      onClick={() => setShowLead(true)}
                      id="show-lead-form-btn"
                    >
                      Send me the report →
                    </button>
                  </div>
                ) : (
                  <LeadCapture
                    shareId={shareId}
                    auditData={audit}
                    onDone={() => setLeadDone(true)}
                  />
                )}
              </div>
            ) : (
              <div className="card ar-lead__done">
                <span style={{ fontSize: 28 }}>✅</span>
                <h4>Report sent!</h4>
                <p style={{ fontSize: 13, color: 'var(--text-2)' }}>
                  Check your inbox. We'll be in touch if we spot a Credex deal for you.
                </p>
              </div>
            )}

            {/* New audit */}
            <button
              className="btn btn-ghost"
              style={{ width: '100%' }}
              onClick={onReset}
              id="new-audit-btn"
            >
              ← Run a new audit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
